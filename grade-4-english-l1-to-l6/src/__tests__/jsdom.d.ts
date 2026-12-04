/* jsdom ships no bundled types; tests only need the constructor + window. */
declare module "jsdom" {
  export class JSDOM {
    constructor(html: string, options?: any);
    readonly window: any;
  }
}
