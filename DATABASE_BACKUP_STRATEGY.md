# 💾 Stratégie de Backup Base de Données - BilanCompetence.AI

Ce document décrit la stratégie de sauvegarde et de restauration de la base de données MySQL pour garantir la continuité d'activité et la protection des données.

---

## 🎯 Objectifs de la Stratégie de Backup

### Objectifs Principaux

1. **Protection contre la perte de données** : Garantir qu'aucune donnée critique n'est perdue en cas de panne
2. **Conformité réglementaire** : Respecter les exigences RGPD et Qualiopi en matière de conservation des données
3. **Continuité d'activité** : Minimiser le temps d'indisponibilité en cas d'incident
4. **Traçabilité** : Maintenir un historique des sauvegardes pour audit

### Indicateurs Clés (RTO/RPO)

| Indicateur | Valeur Cible | Description |
|------------|--------------|-------------|
| **RPO** (Recovery Point Objective) | 24 heures | Perte de données maximale acceptable |
| **RTO** (Recovery Time Objective) | 4 heures | Temps de restauration maximal |
| **Rétention** | 30 jours | Durée de conservation des backups |

---

## 📅 Fréquence des Sauvegardes

### Sauvegardes Automatiques Quotidiennes

**Fréquence** : Tous les jours à 2h00 du matin (UTC)  
**Type** : Backup complet de la base de données  
**Rétention** : 30 jours (suppression automatique après)

### Sauvegardes Hebdomadaires

**Fréquence** : Tous les dimanches à 3h00 du matin (UTC)  
**Type** : Backup complet + logs de transactions  
**Rétention** : 90 jours

### Sauvegardes Mensuelles

**Fréquence** : Le 1er de chaque mois à 4h00 du matin (UTC)  
**Type** : Backup complet archivé  
**Rétention** : 1 an (pour conformité Qualiopi)

### Sauvegardes Manuelles

**Déclenchement** : Avant toute opération critique (migration, mise à jour majeure)  
**Type** : Backup complet  
**Rétention** : Jusqu'à validation de l'opération

---

## 🛠️ Méthodes de Sauvegarde

### 1. Backup Complet (Full Backup)

Sauvegarde complète de toutes les tables et données.

**Avantages** :
- Restauration rapide et simple
- Aucune dépendance à d'autres backups

**Inconvénients** :
- Taille importante
- Temps de sauvegarde plus long

**Commande** :
```bash
mysqldump --single-transaction --routines --triggers --events \
  --host=$DB_HOST --user=$DB_USER --password=$DB_PASSWORD \
  $DB_NAME > backup_full_$(date +%Y%m%d_%H%M%S).sql
```

---

### 2. Backup Incrémental

Sauvegarde uniquement des modifications depuis le dernier backup.

**Avantages** :
- Rapide
- Taille réduite

**Inconvénients** :
- Restauration plus complexe (nécessite le backup complet + tous les incrémentaux)

**Commande** :
```bash
# Activer les binary logs dans MySQL
# my.cnf:
# log-bin=/var/log/mysql/mysql-bin.log
# expire_logs_days=7

# Flush des logs pour créer un nouveau fichier
mysql -u$DB_USER -p$DB_PASSWORD -e "FLUSH LOGS"

# Copier les binary logs
cp /var/log/mysql/mysql-bin.* /backups/incremental/
```

---

### 3. Backup Logique vs Physique

| Type | Méthode | Avantages | Inconvénients |
|------|---------|-----------|---------------|
| **Logique** | `mysqldump` | Portable, lisible, flexible | Plus lent, plus volumineux |
| **Physique** | Copie des fichiers InnoDB | Rapide, compact | Nécessite arrêt du serveur ou snapshot |

**Recommandation** : Utiliser `mysqldump` pour BilanCompetence.AI (base de taille moyenne, portabilité importante).

---

## 📦 Stockage des Sauvegardes

### Stratégie 3-2-1

- **3 copies** : Original + 2 backups
- **2 supports** : Stockage local + stockage distant
- **1 hors site** : Au moins une copie dans un datacenter différent

### Emplacements de Stockage

#### 1. Stockage Local (Serveur)
- **Chemin** : `/var/backups/bilancompetence-ai/`
- **Rétention** : 7 jours
- **Avantage** : Restauration rapide

#### 2. Stockage S3 (AWS/Compatible)
- **Bucket** : `bilancompetence-backups`
- **Rétention** : 30 jours (quotidien), 90 jours (hebdomadaire), 1 an (mensuel)
- **Avantage** : Durabilité élevée (99.999999999%)

#### 3. Stockage Hors Site (Optionnel)
- **Solution** : Serveur de backup distant ou service tiers (Backblaze B2, Google Cloud Storage)
- **Rétention** : 90 jours
- **Avantage** : Protection contre les sinistres majeurs

---

## 🔐 Sécurité des Sauvegardes

### Chiffrement

**Chiffrement au repos** :
```bash
# Chiffrer le backup avec GPG
mysqldump ... | gzip | gpg --encrypt --recipient backup@bilancompetence.ai > backup.sql.gz.gpg
```

**Chiffrement en transit** :
- Utiliser HTTPS/TLS pour les transferts vers S3
- SSH/SFTP pour les transferts vers serveurs distants

### Contrôle d'Accès

- **Permissions fichiers** : `chmod 600` (lecture/écriture propriétaire uniquement)
- **Accès S3** : IAM roles avec principe du moindre privilège
- **Audit** : Logs d'accès aux sauvegardes

### Rotation des Clés

- Rotation des clés de chiffrement tous les 6 mois
- Rotation des credentials S3 tous les 3 mois

---

## 🔄 Procédure de Restauration

### Restauration Complète

**Étapes** :

1. **Arrêter l'application** (pour éviter les écritures pendant la restauration)
   ```bash
   systemctl stop bilancompetence-ai
   ```

2. **Créer un backup de sécurité de l'état actuel**
   ```bash
   mysqldump ... > backup_pre_restore_$(date +%Y%m%d_%H%M%S).sql
   ```

3. **Restaurer le backup**
   ```bash
   # Décompresser si nécessaire
   gunzip backup_full_20251108.sql.gz
   
   # Restaurer
   mysql -u$DB_USER -p$DB_PASSWORD $DB_NAME < backup_full_20251108.sql
   ```

4. **Vérifier l'intégrité des données**
   ```bash
   mysql -u$DB_USER -p$DB_PASSWORD -e "
     SELECT COUNT(*) FROM users;
     SELECT COUNT(*) FROM bilans;
     SELECT COUNT(*) FROM competences;
   "
   ```

5. **Redémarrer l'application**
   ```bash
   systemctl start bilancompetence-ai
   ```

6. **Tester les fonctionnalités critiques**
   - Connexion utilisateur
   - Affichage des bilans
   - Génération de documents

---

### Restauration Partielle (Table Spécifique)

```bash
# Extraire une table spécifique du backup
sed -n '/CREATE TABLE `users`/,/UNLOCK TABLES/p' backup_full.sql > users_only.sql

# Restaurer uniquement cette table
mysql -u$DB_USER -p$DB_PASSWORD $DB_NAME < users_only.sql
```

---

### Restauration Point-in-Time (avec Binary Logs)

```bash
# 1. Restaurer le dernier backup complet
mysql -u$DB_USER -p$DB_PASSWORD $DB_NAME < backup_full_20251108.sql

# 2. Appliquer les binary logs jusqu'au point souhaité
mysqlbinlog --stop-datetime="2025-11-08 14:30:00" \
  mysql-bin.000001 mysql-bin.000002 | \
  mysql -u$DB_USER -p$DB_PASSWORD $DB_NAME
```

---

## 🤖 Automatisation des Sauvegardes

### Script de Backup Automatique

Créer le fichier `/usr/local/bin/backup-bilancompetence.sh` :

```bash
#!/bin/bash

# Configuration
DB_HOST="localhost"
DB_USER="backup_user"
DB_PASSWORD="secure_password"
DB_NAME="bilancompetence"
BACKUP_DIR="/var/backups/bilancompetence-ai"
S3_BUCKET="s3://bilancompetence-backups"
RETENTION_DAYS=30

# Créer le répertoire de backup si nécessaire
mkdir -p $BACKUP_DIR

# Nom du fichier de backup
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql"

# Effectuer le backup
echo "[$(date)] Début du backup..."
mysqldump --single-transaction --routines --triggers --events \
  --host=$DB_HOST --user=$DB_USER --password=$DB_PASSWORD \
  $DB_NAME > $BACKUP_FILE

# Vérifier le succès
if [ $? -eq 0 ]; then
  echo "[$(date)] Backup réussi: $BACKUP_FILE"
  
  # Compresser le backup
  gzip $BACKUP_FILE
  BACKUP_FILE="$BACKUP_FILE.gz"
  
  # Uploader vers S3
  aws s3 cp $BACKUP_FILE $S3_BUCKET/ --storage-class STANDARD_IA
  
  if [ $? -eq 0 ]; then
    echo "[$(date)] Upload S3 réussi"
  else
    echo "[$(date)] ERREUR: Upload S3 échoué"
  fi
  
  # Supprimer les backups locaux de plus de 7 jours
  find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete
  
  # Supprimer les backups S3 de plus de $RETENTION_DAYS jours
  aws s3 ls $S3_BUCKET/ | while read -r line; do
    FILE_DATE=$(echo $line | awk '{print $1}')
    FILE_NAME=$(echo $line | awk '{print $4}')
    FILE_AGE=$(( ($(date +%s) - $(date -d "$FILE_DATE" +%s)) / 86400 ))
    
    if [ $FILE_AGE -gt $RETENTION_DAYS ]; then
      aws s3 rm "$S3_BUCKET/$FILE_NAME"
      echo "[$(date)] Supprimé: $FILE_NAME (âge: $FILE_AGE jours)"
    fi
  done
  
else
  echo "[$(date)] ERREUR: Backup échoué"
  exit 1
fi

echo "[$(date)] Backup terminé"
```

**Rendre le script exécutable** :
```bash
chmod +x /usr/local/bin/backup-bilancompetence.sh
```

---

### Configuration Cron

Ajouter au crontab (`crontab -e`) :

```cron
# Backup quotidien à 2h00 du matin
0 2 * * * /usr/local/bin/backup-bilancompetence.sh >> /var/log/bilancompetence-backup.log 2>&1

# Backup hebdomadaire le dimanche à 3h00
0 3 * * 0 /usr/local/bin/backup-bilancompetence.sh --weekly >> /var/log/bilancompetence-backup.log 2>&1

# Backup mensuel le 1er de chaque mois à 4h00
0 4 1 * * /usr/local/bin/backup-bilancompetence.sh --monthly >> /var/log/bilancompetence-backup.log 2>&1
```

---

## 📧 Notifications et Alertes

### Notification par Email en Cas d'Échec

Ajouter à la fin du script de backup :

```bash
# Envoyer une notification en cas d'échec
if [ $? -ne 0 ]; then
  echo "Le backup de BilanCompetence.AI a échoué le $(date)" | \
    mail -s "ALERTE: Échec du backup" admin@bilancompetence.ai
fi
```

### Monitoring avec Healthchecks.io

```bash
# Début du script
curl -fsS -m 10 --retry 5 https://hc-ping.com/YOUR_UUID/start

# Fin du script (succès)
curl -fsS -m 10 --retry 5 https://hc-ping.com/YOUR_UUID

# En cas d'échec
curl -fsS -m 10 --retry 5 https://hc-ping.com/YOUR_UUID/fail
```

---

## 🧪 Tests de Restauration

### Fréquence des Tests

- **Tests mensuels** : Restauration complète sur environnement de test
- **Tests trimestriels** : Restauration point-in-time
- **Tests annuels** : Simulation de sinistre complet (disaster recovery)

### Checklist de Test

- [ ] Télécharger le backup depuis S3
- [ ] Décompresser et vérifier l'intégrité du fichier
- [ ] Restaurer sur une base de données de test
- [ ] Vérifier le nombre d'enregistrements dans chaque table
- [ ] Tester la connexion de l'application
- [ ] Vérifier les fonctionnalités critiques
- [ ] Mesurer le temps de restauration (RTO)
- [ ] Documenter les résultats

---

## 📊 Monitoring et Métriques

### Métriques à Surveiller

| Métrique | Seuil d'Alerte | Action |
|----------|----------------|--------|
| **Taille du backup** | > 10 GB | Vérifier la croissance anormale |
| **Durée du backup** | > 30 minutes | Optimiser ou passer au backup physique |
| **Taux d'échec** | > 5% | Investiguer les causes |
| **Espace disque** | < 20% libre | Nettoyer ou augmenter le stockage |

### Dashboard de Monitoring

Créer un tableau de bord avec :
- Historique des backups (succès/échecs)
- Taille des backups au fil du temps
- Temps d'exécution
- Espace de stockage utilisé

---

## 🔍 Vérification d'Intégrité

### Checksum des Backups

```bash
# Générer le checksum lors du backup
sha256sum backup_full_20251108.sql.gz > backup_full_20251108.sql.gz.sha256

# Vérifier l'intégrité avant restauration
sha256sum -c backup_full_20251108.sql.gz.sha256
```

### Test de Restauration Automatique

```bash
#!/bin/bash
# Script de test automatique de restauration

TEST_DB="bilancompetence_test"
BACKUP_FILE="$1"

# Créer une base de test
mysql -u$DB_USER -p$DB_PASSWORD -e "DROP DATABASE IF EXISTS $TEST_DB; CREATE DATABASE $TEST_DB;"

# Restaurer le backup
gunzip -c $BACKUP_FILE | mysql -u$DB_USER -p$DB_PASSWORD $TEST_DB

# Vérifier les tables
TABLE_COUNT=$(mysql -u$DB_USER -p$DB_PASSWORD -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$TEST_DB'")

if [ $TABLE_COUNT -eq 12 ]; then
  echo "✅ Test de restauration réussi: $TABLE_COUNT tables restaurées"
  exit 0
else
  echo "❌ Test de restauration échoué: $TABLE_COUNT tables (attendu: 12)"
  exit 1
fi
```

---

## 📋 Conformité Réglementaire

### RGPD

- **Droit à l'effacement** : Prévoir une procédure pour supprimer les données d'un utilisateur dans les backups
- **Durée de conservation** : Respecter les durées légales (1 an pour Qualiopi)
- **Sécurité** : Chiffrer les backups contenant des données personnelles

### Qualiopi

- **Traçabilité** : Conserver les logs d'activité pendant 1 an minimum
- **Preuve de formation** : Sauvegarder les documents de synthèse et plans d'action
- **Audit** : Pouvoir fournir l'historique des backups sur demande

---

## 🚨 Plan de Reprise d'Activité (PRA)

### Scénarios de Sinistre

#### 1. Corruption de Base de Données
- **Impact** : Perte partielle de données
- **Solution** : Restauration du dernier backup quotidien
- **RTO** : 2 heures

#### 2. Panne Serveur
- **Impact** : Indisponibilité totale
- **Solution** : Déploiement sur nouveau serveur + restauration backup
- **RTO** : 4 heures

#### 3. Sinistre Datacenter
- **Impact** : Perte du serveur et des backups locaux
- **Solution** : Restauration depuis S3 sur nouveau datacenter
- **RTO** : 8 heures

### Contacts d'Urgence

| Rôle | Nom | Téléphone | Email |
|------|-----|-----------|-------|
| **Administrateur Système** | À définir | +33 X XX XX XX XX | admin@bilancompetence.ai |
| **DBA** | À définir | +33 X XX XX XX XX | dba@bilancompetence.ai |
| **Responsable Technique** | À définir | +33 X XX XX XX XX | tech@bilancompetence.ai |

---

## 📚 Ressources et Références

- **MySQL Backup Documentation** : https://dev.mysql.com/doc/refman/8.0/en/backup-and-recovery.html
- **AWS S3 Best Practices** : https://docs.aws.amazon.com/AmazonS3/latest/userguide/backup-best-practices.html
- **RGPD Guide** : https://www.cnil.fr/fr/reglement-europeen-protection-donnees

---

## ✅ Checklist de Mise en Place

- [ ] Créer l'utilisateur MySQL dédié aux backups avec privilèges minimaux
- [ ] Configurer le script de backup automatique
- [ ] Créer le bucket S3 avec chiffrement activé
- [ ] Configurer les tâches cron
- [ ] Mettre en place les notifications par email
- [ ] Tester la restauration sur environnement de test
- [ ] Documenter les procédures dans le wiki interne
- [ ] Former l'équipe technique aux procédures de restauration
- [ ] Planifier les tests de restauration mensuels
- [ ] Mettre en place le monitoring des backups

---

**Document créé le** : 8 novembre 2025  
**Version du projet** : 3f795201  
**Prochaine révision** : Après premier test de restauration en production
