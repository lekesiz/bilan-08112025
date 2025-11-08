import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface BilanFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  phaseFilter: string;
  onPhaseChange: (value: string) => void;
}

export function BilanFilters({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  phaseFilter,
  onPhaseChange,
}: BilanFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher un bilan..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      <Select value={statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger className="w-full md:w-[200px]">
          <SelectValue placeholder="Tous les statuts" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tous les statuts</SelectItem>
          <SelectItem value="en_attente">En attente</SelectItem>
          <SelectItem value="en_cours">En cours</SelectItem>
          <SelectItem value="termine">Terminé</SelectItem>
          <SelectItem value="archive">Archivé</SelectItem>
        </SelectContent>
      </Select>

      <Select value={phaseFilter} onValueChange={onPhaseChange}>
        <SelectTrigger className="w-full md:w-[200px]">
          <SelectValue placeholder="Toutes les phases" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes les phases</SelectItem>
          <SelectItem value="preliminaire">Préliminaire</SelectItem>
          <SelectItem value="investigation">Investigation</SelectItem>
          <SelectItem value="conclusion">Conclusion</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
