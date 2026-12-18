import React from "react";
import { FolderKanban } from "lucide-react";

export default function EmptyState({ title, description = "When data is added, it will appear here." }) {
  return <div className="empty"><FolderKanban size={28} /><b>{title}</b><span>{description}</span></div>;
}
