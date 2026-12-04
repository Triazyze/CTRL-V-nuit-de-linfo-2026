export interface LithaColors {
  primary?: string;
  accent?: string;
  coffee?: string;
  foam?: string;
  background?: string;
  text?: string;
  backdrop?: string;
}

export const COLOR_VARS: Record<keyof LithaColors, string> = {
  primary: '--litha-primary',
  accent: '--litha-accent',
  coffee: '--litha-coffee',
  foam: '--litha-foam',
  background: '--litha-bg',
  text: '--litha-text',
  backdrop: '--litha-backdrop',
};
