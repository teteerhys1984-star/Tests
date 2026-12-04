/* Test entry: exposes the real app + data + engine for the jsdom runner. */
import React from "react";
import { createRoot } from "react-dom/client";
import App from "../src/App";
import * as data from "../src/exam/data";
import * as engine from "../src/exam/engine";

(window as unknown as Record<string, unknown>).__TEST__ = { React, createRoot, App, data, engine };
