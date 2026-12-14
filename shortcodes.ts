export type ShortcodeCallbackAttributes = {
  [key: string]: string;
};

export type ShortcodeCallback = (attrs: ShortcodeCallbackAttributes) => string;

export type ShortcodeMap = {
  [key: string]: ShortcodeCallback;
};

const shortcodes = new Map<string, ShortcodeCallback>();

export const add = (
  generic: string | ShortcodeMap,
  callback?: ShortcodeCallback,
): void => {
  if (typeof generic === 'string') {
    if (callback) {
      shortcodes.set(generic, callback);
    }
  } else {
    Object.entries(generic).forEach(([name, handler]) => {
      shortcodes.set(name, handler);
    });
  }
};

const findHandler = (
  name: string,
  handlers?: ShortcodeMap,
): ShortcodeCallback | undefined => {
  if (handlers) {
    // Only own properties to avoid calling e.g. `Object.prototype.toString`
    return Object.hasOwn(handlers, name) ? handlers[name] : undefined;
  }
  return shortcodes.get(name);
};

export const parse = (input: string, handlers?: ShortcodeMap): string =>
  input.replace(
    /\(([a-z0-9_-]+):(.*?)\)/gim,
    (match, name: string, values: string) => {
      const handler = findHandler(name, handlers);

      if (!handler) {
        return match;
      }

      const [value = '', ...splitted] = values.split(
        /(\s*([a-z0-9_-]+):\s*)/gim,
      );
      const attrs: ShortcodeCallbackAttributes = { [name]: value.trim() };

      for (let i = 0; i < splitted.length; i += 3) {
        attrs[splitted[i + 1].trim()] = splitted[i + 2].trim();
      }

      return handler(attrs);
    },
  );
