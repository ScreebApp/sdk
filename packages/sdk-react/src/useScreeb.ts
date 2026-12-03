import * as React from "react";

import ScreebContext from "./context";
import { ScreebContextValues } from "./types";

export const useScreeb = () => {
  const context = React.useContext(ScreebContext);

  if (context === undefined) {
    // eslint-disable-next-line no-console
    console.warn("`useScreeb` must be used within `ScreebProvider`.");
  }

  return context as ScreebContextValues;
};
