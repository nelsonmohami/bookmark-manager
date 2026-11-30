import { useEffect } from "react";
import { BookmarkData, BookmarkInput, bookmarkSchema } from "../../schemas";
import { BookmarkWithTags } from "../../types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useServerTransition } from "@/shared/hooks/use-server-transition";
import { updateBookmark, createBookmark } from "../../actions";


const EMPTY_VALUES: BookmarkInput = {
  title: "",
  url: "",
  description: "",
  tags: [],
};

const toFormValues = (bookmark?: BookmarkWithTags): BookmarkInput =>
  bookmark
    ? {
        title: bookmark.title,
        url: bookmark.url,
        description: bookmark.description ?? "",
        tags: bookmark.tags.map((tag) => tag.name),
      }
    : EMPTY_VALUES;


interface BookmarkFormProps {
    bookmark?: BookmarkWithTags | null;
    isFormOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export const useBookmarkForm = ({ bookmark, isFormOpen, onOpenChange }: BookmarkFormProps) => {
    const isEdit = Boolean(bookmark);
    const [isPending, startTransition] = useServerTransition();

    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm<BookmarkInput, unknown, BookmarkData>({
        resolver: zodResolver(bookmarkSchema),
        defaultValues: toFormValues(bookmark ?? undefined),
    });

    // Re-sync the form whenever the dialog opens or the edited bookmark changes.
    useEffect(() => {
        if (isFormOpen) reset(toFormValues(bookmark ?? undefined));
    }, [isFormOpen, bookmark, reset]);

    const onSubmit = (data: BookmarkData) => {
        startTransition(async () => {
            const result = bookmark
                ? await updateBookmark(bookmark.id, data)
                : await createBookmark(data);

            if (!result.success) {
                Object.entries(result.fieldErrors ?? {}).forEach(([field, messages]) => {
                    if (messages?.[0] && field in EMPTY_VALUES) {
                        setError(field as keyof BookmarkInput, { message: messages[0] });
                    }
                });
                toast.error(result.error);
                return;
            }

            toast.success(isEdit ? "Bookmark updated" : "Bookmark created");
            onOpenChange(false);
        });
    };

    return {
        control,
        errors,
        isPending,
        isEdit,
        register,
        handleSubmit,
        onSubmit
    }

};