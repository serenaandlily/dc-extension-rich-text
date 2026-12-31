import { isMarkActive } from "@dc-extension-rich-text/common";

function rangeHasFilteredMark(
  doc: any,
  from: number,
  to: number,
  type: any,
  filter: (mark: any) => boolean
): boolean {
  let found = false;
  if (to > from) {
    doc.nodesBetween(from, to, (node: any) => {
      if (type.isInSet(node.marks) && node.marks.filter(filter).length > 0) {
        found = true;
      }
      return !found;
    });
  }
  return found;
}

export function isFilteredMarkActive(
  state: any,
  type: any,
  filter: (mark: any) => boolean
): boolean {
  const { from, $from, to, empty } = state.selection;
  if (empty) {
    if (!type.isInSet(state.storedMarks || $from.marks())) {
      return false;
    }
    const validMarks = (state.storedMarks || $from.marks()).filter(filter);
    return validMarks.length > 0;
  } else {
    return rangeHasFilteredMark(state.doc, from, to, type, filter);
  }
}

function getMarkFromRange(
  state: any,
  from: number,
  to: number,
  markType: any
): any | undefined {
  let result: any;
  if (to > from) {
    state.doc.nodesBetween(from, to, (node: any) => {
      if (markType.isInSet(node.marks)) {
        result = node.marks.find((x: any) => x.type === markType);
        return false;
      }
      return true;
    });
  }
  return result;
}

function getStoredMark(state: any, markType: any): any | undefined {
  const ref = state.selection;
  const $cursor = ref.$cursor;

  if ($cursor) {
    return (state.storedMarks || $cursor.marks()).find(
      (x: any) => x.type === markType
    );
  }
}

function mergeAttrs(oldAttrs: any, newAttrs: any): any {
  return {
    ...oldAttrs,
    ...newAttrs
  };
}

export function setMarkAttributes(
  markType: any,
  attrs: any
): (state: any, dispatch: any) => void {
  return (state: any, dispatch: any): boolean => {
    const ref = state.selection;
    const $cursor = ref.$cursor;
    const ranges = ref.ranges;
    if (dispatch) {
      if ($cursor) {
        if (markType.isInSet(state.storedMarks || $cursor.marks())) {
          const existingMark = getStoredMark(state, markType);
          dispatch(state.tr.removeStoredMark(markType));
          if (existingMark) {
            dispatch(
              state.tr.addStoredMark(
                markType.create(mergeAttrs(existingMark.attrs, attrs))
              )
            );
          }
        } else {
          dispatch(state.tr.addStoredMark(markType.create(attrs)));
        }
      } else {
        let has = false;
        const tr = state.tr;
        for (let i = 0; !has && i < ranges.length; i++) {
          const ref$1 = ranges[i];
          const $from = ref$1.$from;
          const $to = ref$1.$to;
          has = state.doc.rangeHasMark($from.pos, $to.pos, markType);
        }
        for (const ref$2 of ranges) {
          const $from$1 = ref$2.$from;
          const $to$1 = ref$2.$to;
          if (has) {
            const markAttrs = {
              ...getMarkFromRange(state, $from$1.pos, $to$1.pos, markType).attrs
            };
            tr.removeMark($from$1.pos, $to$1.pos, markType);
            tr.addMark(
              $from$1.pos,
              $to$1.pos,
              markType.create(mergeAttrs(markAttrs, attrs))
            );
          } else {
            tr.addMark($from$1.pos, $to$1.pos, markType.create(attrs));
          }
        }
        dispatch(tr.scrollIntoView());
      }
    }
    return true;
  };
}

export function getClassNames(mark: any): string[] {
  return ((mark && mark.attrs.class) || "").split(/\s+/).filter(Boolean);
}

// Adds a class to the selection, replacing only the classes of its own group.
export function setMarkGroupClass(
  markType: any,
  className: string,
  groupClassNames: string[]
): (state: any, dispatch: any) => void {
  const mergeClass = (marks: any[]): any => {
    const mark = markType.isInSet(marks);
    const kept = getClassNames(mark).filter(
      name => groupClassNames.indexOf(name) === -1
    );
    return markType.create({
      ...(mark && mark.attrs),
      class: [...kept, className].join(" ")
    });
  };

  return (state: any, dispatch: any): boolean => {
    const { $cursor, ranges } = state.selection;
    const tr = state.tr;

    if ($cursor) {
      tr.addStoredMark(mergeClass(state.storedMarks || $cursor.marks()));
    } else {
      // Merged piece by piece, so text with several styles keeps each of them.
      for (const { $from, $to } of ranges) {
        state.doc.nodesBetween($from.pos, $to.pos, (node: any, pos: number) => {
          if (node.isInline) {
            tr.addMark(
              Math.max(pos, $from.pos),
              Math.min(pos + node.nodeSize, $to.pos),
              mergeClass(node.marks)
            );
          }
        });
      }
      tr.scrollIntoView();
    }

    if (dispatch) {
      dispatch(tr);
    }
    return true;
  };
}
