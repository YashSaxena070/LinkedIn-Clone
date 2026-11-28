import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Loader2, Send, X } from 'lucide-react';
import { z } from 'zod';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useCreatePost } from '@/hooks/usePosts';
import { useAppSelector } from '@/store/hooks';
import { cn } from '@/lib/utils';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const createPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write something to share with your network.')
    .max(3000, 'Post content cannot exceed 3,000 characters.'),
  file: z
    .instanceof(File, {
      message: 'Please attach an image (required by backend Posts Service).',
    })
    .refine((file) => file.size > 0, 'Attached file cannot be empty.')
    .refine((file) => file.size <= MAX_FILE_SIZE_BYTES, 'Image size must be 10 MB or less.')
    .refine(
      (file) => file.type.startsWith('image/'),
      'Only image files (PNG, JPG, WebP, GIF) are supported.'
    ),
});

type CreatePostFormValues = z.infer<typeof createPostSchema>;

export function CreatePostCard() {
  const user = useAppSelector((state) => state.auth.user);
  const createPostMutation = useCreatePost();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreatePostFormValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      content: '',
    },
  });

  const contentValue = watch('content') || '';
  const selectedFile = watch('file');

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleFileChange = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setValue('file', file, { shouldValidate: true });
    setIsExpanded(true);
  };

  const clearSelectedFile = () => {
    setValue('file', undefined as unknown as File, { shouldValidate: false });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = async (values: CreatePostFormValues) => {
    await createPostMutation.mutateAsync({
      content: values.content,
      file: values.file,
    });
    reset({ content: '' });
    clearSelectedFile();
    setIsExpanded(false);
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="flex items-start gap-3">
            <UserAvatar name={user?.name} userId={user?.id} size="md" className="mt-0.5" />
            <div className="flex-1 min-w-0">
              <Textarea
                {...register('content')}
                onFocus={() => setIsExpanded(true)}
                placeholder="Share an update, engineering insight, or milestone with your connections..."
                rows={isExpanded ? 3 : 2}
                className={cn(
                  'resize-none rounded-xl border-black/15 bg-[#F8FAFC] focus:bg-white transition-all',
                  errors.content && 'border-red-400 focus-visible:ring-red-400'
                )}
              />
              {errors.content && (
                <p className="mt-1 text-xs font-medium text-[#CC1016]">
                  {errors.content.message}
                </p>
              )}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files)}
          />

          {previewUrl && selectedFile && (
            <div className="relative overflow-hidden rounded-xl border border-black/10 bg-slate-50">
              <img
                src={previewUrl}
                alt="Selected upload preview"
                className="max-h-72 w-full object-cover"
              />
              <button
                type="button"
                onClick={clearSelectedFile}
                aria-label="Remove image"
                className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/85"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center justify-between border-t border-black/[0.06] bg-white/95 px-3 py-2 text-xs text-[#5E5E5E]">
                <span className="truncate font-medium text-[#191919]">{selectedFile.name}</span>
                <span>{(selectedFile.size / 1024).toFixed(0)} KB</span>
              </div>
            </div>
          )}

          {errors.file && (
            <p className="text-xs font-medium text-[#CC1016]">{errors.file.message}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-black/[0.06]">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="text-[#0A66C2] hover:bg-[#EBF4FF] hover:text-[#004182]"
              >
                <ImagePlus className="h-4 w-4" />
                {selectedFile ? 'Change Image' : 'Attach Image'}
              </Button>
              <Badge variant="secondary" className="hidden sm:inline-flex text-[11px]">
                Required by Posts API
              </Badge>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <span className="text-xs text-[#5E5E5E] tabular-nums">
                {contentValue.length}/3000
              </span>
              <Button
                type="submit"
                size="pill-sm"
                disabled={createPostMutation.isPending}
              >
                {createPostMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Post
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

