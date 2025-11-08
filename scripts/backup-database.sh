#!/bin/bash

################################################################################
# Script de Backup Manuel - BilanCompetence.AI
# 
# Ce script permet d'effectuer un backup manuel de la base de données
# Usage: ./backup-database.sh [--type=full|incremental] [--upload-s3]
################################################################################

set -e  # Arrêter en cas d'erreur

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="$PROJECT_DIR/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction d'affichage
log_info() {
  echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
  echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
  echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier que les variables d'environnement sont définies
if [ -z "$DATABASE_URL" ]; then
  log_error "DATABASE_URL n'est pas définie"
  log_info "Chargement depuis .env..."
  
  if [ -f "$PROJECT_DIR/.env" ]; then
    export $(grep -v '^#' "$PROJECT_DIR/.env" | xargs)
  else
    log_error "Fichier .env introuvable"
    exit 1
  fi
fi

# Parser DATABASE_URL
# Format: mysql://user:password@host:port/database
if [[ $DATABASE_URL =~ mysql://([^:]+):([^@]+)@([^:]+):([0-9]+)/(.+) ]]; then
  DB_USER="${BASH_REMATCH[1]}"
  DB_PASSWORD="${BASH_REMATCH[2]}"
  DB_HOST="${BASH_REMATCH[3]}"
  DB_PORT="${BASH_REMATCH[4]}"
  DB_NAME="${BASH_REMATCH[5]}"
else
  log_error "Format DATABASE_URL invalide"
  exit 1
fi

# Créer le répertoire de backup
mkdir -p "$BACKUP_DIR"

# Parser les arguments
BACKUP_TYPE="full"
UPLOAD_S3=false

for arg in "$@"; do
  case $arg in
    --type=*)
      BACKUP_TYPE="${arg#*=}"
      ;;
    --upload-s3)
      UPLOAD_S3=true
      ;;
    --help)
      echo "Usage: $0 [--type=full|incremental] [--upload-s3]"
      echo ""
      echo "Options:"
      echo "  --type=full         Backup complet (par défaut)"
      echo "  --type=incremental  Backup incrémental"
      echo "  --upload-s3         Uploader vers S3 après le backup"
      echo "  --help              Afficher cette aide"
      exit 0
      ;;
  esac
done

# Fonction de backup complet
backup_full() {
  local backup_file="$BACKUP_DIR/backup_full_$TIMESTAMP.sql"
  
  log_info "Début du backup complet..."
  log_info "Base de données: $DB_NAME"
  log_info "Hôte: $DB_HOST:$DB_PORT"
  
  # Effectuer le backup avec mysqldump
  mysqldump \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    --host="$DB_HOST" \
    --port="$DB_PORT" \
    --user="$DB_USER" \
    --password="$DB_PASSWORD" \
    "$DB_NAME" > "$backup_file"
  
  if [ $? -eq 0 ]; then
    log_info "Backup réussi: $backup_file"
    
    # Compresser le backup
    log_info "Compression du backup..."
    gzip "$backup_file"
    backup_file="$backup_file.gz"
    
    # Calculer le checksum
    sha256sum "$backup_file" > "$backup_file.sha256"
    log_info "Checksum créé: $backup_file.sha256"
    
    # Afficher la taille
    local size=$(du -h "$backup_file" | cut -f1)
    log_info "Taille du backup: $size"
    
    echo "$backup_file"
  else
    log_error "Échec du backup"
    exit 1
  fi
}

# Fonction de backup incrémental (placeholder)
backup_incremental() {
  log_warn "Le backup incrémental nécessite la configuration des binary logs MySQL"
  log_warn "Cette fonctionnalité sera implémentée ultérieurement"
  log_info "Exécution d'un backup complet à la place..."
  backup_full
}

# Fonction d'upload vers S3
upload_to_s3() {
  local file="$1"
  
  if [ -z "$S3_BACKUP_BUCKET" ]; then
    log_warn "S3_BACKUP_BUCKET n'est pas définie, upload ignoré"
    return 1
  fi
  
  log_info "Upload vers S3: $S3_BACKUP_BUCKET"
  
  # Vérifier si aws-cli est installé
  if ! command -v aws &> /dev/null; then
    log_error "aws-cli n'est pas installé"
    log_info "Installation: pip install awscli"
    return 1
  fi
  
  # Upload du fichier
  aws s3 cp "$file" "s3://$S3_BACKUP_BUCKET/" --storage-class STANDARD_IA
  
  if [ $? -eq 0 ]; then
    # Upload du checksum
    aws s3 cp "$file.sha256" "s3://$S3_BACKUP_BUCKET/"
    log_info "Upload S3 réussi"
  else
    log_error "Échec de l'upload S3"
    return 1
  fi
}

# Fonction de nettoyage des anciens backups
cleanup_old_backups() {
  local retention_days=7
  
  log_info "Nettoyage des backups de plus de $retention_days jours..."
  
  find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +$retention_days -delete
  find "$BACKUP_DIR" -name "backup_*.sql.gz.sha256" -mtime +$retention_days -delete
  
  log_info "Nettoyage terminé"
}

# Exécution principale
log_info "=========================================="
log_info "Backup BilanCompetence.AI"
log_info "Type: $BACKUP_TYPE"
log_info "Date: $(date)"
log_info "=========================================="

# Effectuer le backup selon le type
case $BACKUP_TYPE in
  full)
    backup_file=$(backup_full)
    ;;
  incremental)
    backup_file=$(backup_incremental)
    ;;
  *)
    log_error "Type de backup invalide: $BACKUP_TYPE"
    exit 1
    ;;
esac

# Upload vers S3 si demandé
if [ "$UPLOAD_S3" = true ]; then
  upload_to_s3 "$backup_file"
fi

# Nettoyage des anciens backups
cleanup_old_backups

log_info "=========================================="
log_info "Backup terminé avec succès"
log_info "Fichier: $backup_file"
log_info "=========================================="

exit 0
