import { isToolEnabled, ProseMirrorTool, StandardToolOptions } from "@dc-extension-rich-text/common";
import React from 'react';
import { getClassNames, isFilteredMarkActive, setMarkAttributes, setMarkGroupClass } from "../utils/MarkUtils";

export interface InlineStylesToolOptions {
    classNames?: Array<{
        label: string,
        className: string,
        // Styles in different groups combine on the same text; without a group, a style replaces the others.
        group?: string
    }>;
}

export function inlineStyleClassNameTool(schema: any, className: string, classLabel: string): ProseMirrorTool {
    const mark = schema.marks.inline_styles;
    return {
        name: "inline_styles_className_" + className,
        label: classLabel,
        displayLabel: <span className={className}>{classLabel}</span>,
        apply: setMarkAttributes(mark, { class: className }),
        isEnabled: (state: any) => true,
        isActive: (state: any) => isFilteredMarkActive(state, mark, (m) => m.attrs.class === className),
    };
}

export function inlineStyleGroupTool(schema: any, className: string, classLabel: string, groupClassNames: string[]): ProseMirrorTool {
    const mark = schema.marks.inline_styles;
    return {
        ...inlineStyleClassNameTool(schema, className, classLabel),
        keepsFormatting: true,
        apply: setMarkGroupClass(mark, className, groupClassNames),
        isActive: (state: any) =>
            isFilteredMarkActive(state, mark, (m) => m.type === mark && getClassNames(m).indexOf(className) !== -1),
    };
}

export function createInlineStylesTools(schema: any, options: StandardToolOptions): ProseMirrorTool[] {
    const tools: ProseMirrorTool[] = [];

    if (schema.marks.inline_styles && isToolEnabled('inline_styles', options) && options.tools && options.tools.inline_styles) {
        const inlineStylesOptions: InlineStylesToolOptions = options.tools.inline_styles;

        if (inlineStylesOptions.classNames) {
            for (const { className, label, group } of inlineStylesOptions.classNames) {
                if (group) {
                    const groupClassNames = inlineStylesOptions.classNames
                        .filter((x) => x.group === group)
                        .map((x) => x.className);
                    tools.push(inlineStyleGroupTool(schema, className, label, groupClassNames));
                } else {
                    tools.push(inlineStyleClassNameTool(schema, className, label));
                }
            }
        }
    }

    return tools;
}