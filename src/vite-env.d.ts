interface ImportMetaEnv {
  /** Where the website lives, for example https://name.com. Set it when you build for real. */
  readonly VITE_SITE_URL?: string;
  /** Where our server lives. */
  readonly VITE_API_URL?: string;
  /** "off" leaves out what people send us. */
  readonly VITE_DESIGN_UPLOADS?: string;
}
