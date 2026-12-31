import { RichTextEditorContextProps } from "../editor";

export interface ProseMirrorTool {
  name: string;
  label: string;

  displayLabel?: React.ReactElement;
  displayIcon?: React.ReactElement;

  // Skips the clear_formatting the toolbar runs before a tool when an inline style is active.
  keepsFormatting?: boolean;

  isVisible?(
    state: any,
    richTextEditorContext: RichTextEditorContextProps
  ): boolean;
  isEnabled?(
    state: any,
    richTextEditorContext: RichTextEditorContextProps
  ): boolean;
  isActive?(
    state: any,
    richTextEditorContext: RichTextEditorContextProps
  ): boolean;
  apply(
    state: any,
    dispatch: any,
    richTextEditorContext: RichTextEditorContextProps
  ): void;
}
