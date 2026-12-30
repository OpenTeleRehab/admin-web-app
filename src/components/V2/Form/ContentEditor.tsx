import { ComponentProps, useLayoutEffect, useRef, useState } from 'react';
import { Editor } from '@tinymce/tinymce-react';

type ContentEditorProps = ComponentProps<typeof Editor>;

/**
 * TinyMCE editor that only reports changes made by the user.
 * TinyMCE cleans up the HTML it loads and reports that as a change too, which would make an untouched form dirty.
 */
const ContentEditor = ({ value, onEditorChange, init, ...props }: ContentEditorProps) => {
  const isInitialized = useRef(false);
  const isApplyingValue = useRef(false);
  // The last value that was loaded, and what TinyMCE made of it
  const [loaded, setLoaded] = useState<{ value?: string; content?: string }>({});

  // The cleanup runs before the editor applies a new value and the effect right after, so this is only true in between
  useLayoutEffect(() => {
    isApplyingValue.current = false;

    return () => {
      isApplyingValue.current = true;
    };
  });

  const handleEditorChange: ContentEditorProps['onEditorChange'] = (content, editor) => {
    if (!isInitialized.current || isApplyingValue.current) {
      setLoaded({ value, content });
      return;
    }

    onEditorChange?.(content === loaded.content ? loaded.value ?? content : content, editor);
  };

  return (
    <Editor
      {...props}
      value={value === loaded.value ? loaded.content : value}
      init={{
        ...init,
        init_instance_callback: (editor: any) => {
          isInitialized.current = true;
          (init as any)?.init_instance_callback?.(editor);
        }
      }}
      onEditorChange={handleEditorChange}
    />
  );
};

export default ContentEditor;
