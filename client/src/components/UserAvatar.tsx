import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserAvatarProps {
  photoUrl?: string | null;
  name?: string;
  className?: string;
}

/**
 * Composant Avatar utilisateur avec photo ou initiales par défaut
 */
export function UserAvatar({ photoUrl, name, className }: UserAvatarProps) {
  // Générer les initiales à partir du nom
  const getInitials = (fullName?: string) => {
    if (!fullName) return "?";
    const parts = fullName.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  return (
    <Avatar className={className}>
      {photoUrl && (
        <AvatarImage 
          src={photoUrl} 
          alt={name || "Photo de profil"} 
          className="object-cover"
        />
      )}
      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
