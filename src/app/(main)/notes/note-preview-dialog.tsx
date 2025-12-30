"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Trash2 } from "lucide-react";
import { Doc } from "../../../../convex/_generated/dataModel";
import { useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { toast } from "sonner";
import { useState } from "react";

interface NoteDialogProps {
  note: Doc<"notes">;
}

export function NotePreviewDialog({ note }: NoteDialogProps) {
  const searchParams = useSearchParams();
  const deleteNote = useMutation(api.notes.deleteNote);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOpen = searchParams.get("noteId") === note._id;

  function handleCloseDialog() {
    if (isDeleting) return;
    window.history.pushState(null, "", window.location.pathname);
  }

  async function handleDelteNote() {
    setIsDeleting(true);
    try {
      await deleteNote({
        noteId: note._id,
      });
      toast.success("Note deleted");
      handleCloseDialog();
    } catch (error) {
      console.log("failed to delte note", error);
      toast.error("Failed to delete note. Please try again");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleCloseDialog}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{note.title}</DialogTitle>
        </DialogHeader>
        <div className="mt-4 whitespace-pre-wrap">{note.body}</div>
        <DialogFooter className="mt-6">
          <Button
            disabled={isDeleting}
            onClick={handleDelteNote}
            variant="destructive"
            className="gap-2"
          >
            {isDeleting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            {isDeleting ? "Dleting..." : "Delete Note"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
