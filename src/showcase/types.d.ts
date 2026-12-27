declare module "virtual:component-props" {
  export interface PropDoc {
    name: string;
    type: string;
    required: boolean;
    default?: string;
    doc: string;
  }
  export interface ComponentDoc {
    component: string;
    props: PropDoc[];
    /** What else the component takes, such as `<button>`. */
    inherits: string[];
  }
  const components: Record<string, ComponentDoc[]>;
  export default components;
}
