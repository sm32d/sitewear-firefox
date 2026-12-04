import { render } from "preact";
import { BrandBar } from "../ui/Brand.tsx";
import { Editor } from "../ui/Editor.tsx";

render(
  <>
    <BrandBar library />
    <Editor />
  </>,
  document.getElementById("app")!,
);
