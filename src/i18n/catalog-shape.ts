export type LocaleShape<T> = T extends string
    ? string
    : T extends readonly unknown[]
      ? { [K in keyof T]: LocaleShape<T[K]> }
      : T extends object
        ? { [K in keyof T]: LocaleShape<T[K]> }
        : T;
