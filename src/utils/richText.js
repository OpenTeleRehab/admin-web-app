const MEDIA_TAG = /<(img|video|audio|iframe|embed|object)\b/i;

// True when rich-text editor HTML has no visible text or media (e.g. "<p>&nbsp;</p>").
export const isRichTextEmpty = (html) => {
  if (!html) {
    return true;
  }
  if (MEDIA_TAG.test(html)) {
    return false;
  }
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|\u00a0/gi, '')
    .trim() === '';
};
