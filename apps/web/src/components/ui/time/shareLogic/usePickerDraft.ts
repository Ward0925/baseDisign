import { useEffect, useState } from "react";

export function usePickerDraft(committed: string) {
  const [text, setText] = useState(committed);

  useEffect(() => {
    setText(committed);
  }, [committed]);

  return {
    text,
    setDraft: setText,
    endEdit: () => setText(committed),
  };
}
