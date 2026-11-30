import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image as ImageIcon, Loader2, Send, X } from 'lucide-react';
import { z } from 'zod';
import { UserAvatar } from '@/components/common/UserAvatar';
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
      message: 'Please attach a photo to publish your post.',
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
      <CardContent className="p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div className="flex items-start gap-3.5">
            <UserAvatar
              name={user?.name}
              userId={user?.id}
              size="md"
              className="h-11 w-11 shrink-0"
            />
            <div className="flex-1 min-w-0">
              {!isExpanded && !contentValue && !selectedFile ? (
                <button
                  type="button"
                  onClick={() => setIsExpanded(true)}
                  className="flex h-11 w-full items-center rounded-[22px] bg-[#F4F7FB] px-4 text-left text-[13px] text-[#6B788B] transition-colors hover:bg-[#EBF2FF]/70"
                >
                  Share an idea. Start a conversation.
                </button>
              ) : (
                <Textarea
                  {...register('content')}
                  autoFocus
                  placeholder="Share an idea. Start a conversation."
                  rows={3}
                  className={cn(
                    'resize-none rounded-xl border-[#E5EAF1] bg-[#F4F7FB] focus:bg-white',
                    errors.content && 'border-[#B8443D] focus-visible:ring-[#B8443D]'
                  )}
                />
              )}
              {errors.content && (
                <p className="mt-1.5 text-xs font-medium text-[#B8443D]">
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
            <div className="relative overflow-hidden rounded-xl border border-[#E5EAF1] bg-[#F4F7FB]">
              <img
                src={previewUrl}
                alt="Selected upload preview"
                className="max-h-72 w-full object-cover"
              />
              <button
                type="button"
                onClick={clearSelectedFile}
                aria-label="Remove photo"
                className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#17283F]/75 text-white transition-colors hover:bg-[#17283F]"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center justify-between border-t border-[#E5EAF1] bg-white px-3.5 py-2 text-xs text-[#6B788B]">
                <span className="truncate font-medium text-[#17283F]">{selectedFile.name}</span>
                <span>{(selectedFile.size / 1024).toFixed(0)} KB</span>
              </div>
            </div>
          )}

          {errors.file && (
            <p className="text-xs font-medium text-[#B8443D]">{errors.file.message}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5EAF1]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#6B788B] transition-colors hover:bg-[#EBF2FF] hover:text-[#1766DF]"
              >
                <ImageIcon className="h-[18px] w-[18px] text-[#1766DF]" />
                {selectedFile ? 'Change photo' : 'Photo'}
              </button>
              <span className="hidden sm:inline text-[11px] text-[#6B788B]">
                Photo required (PNG, JPG up to 10 MB)
              </span>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              {(isExpanded || contentValue.length > 0) && (
                <span className="text-xs text-[#6B788B] tabular-nums">
                  {contentValue.length}/3000
                </span>
              )}
              <Button
                type="submit"
                size="sm"
                className="px-4"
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
