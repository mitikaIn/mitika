type T = ReturnType<typeof useI18n>["t"];

const GLOBAL_KEYS = ["app.", "common.", "schema."];

export function useTranslate(prefix: string): T {
  const { t } = useI18n();
  return (key: string, ...args: any[]) => {
    if (key.endsWith("index")) key = `${key}.vue`;

    const globalKeyed = GLOBAL_KEYS.find((globalKey) => key.startsWith(globalKey));
    if (globalKeyed == undefined) key = `${prefix}.${key}`;

    return (t as any)(key, ...args);
  };
}
