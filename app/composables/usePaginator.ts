import {
  type ComputedRef,
  type Ref,
  type ShallowRef,
  computed,
  onMounted,
  ref,
  shallowRef,
  toRaw,
  watch,
} from "vue";

import { useLogger } from "@/logging";

export type FetchDataFn<T, U> = (filter: T, offset: number, limit: number) => Promise<U[]>;
export type FetchLengthFn<T> = (filter: T) => Promise<number>;
export type RefreshFn = (refetchLength: boolean) => Promise<void>;
export type PostRefreshFn = () => void;

export function usePaginator<T, U>(
  component: string,
  filter: Ref<T>,
  offset: Ref<number>,
  limit: number,
  fetchLength: FetchLengthFn<T>,
  fetchData: FetchDataFn<T, U>,
  postRefresh: PostRefreshFn = () => {},
): {
  loading: ComputedRef<boolean>;
  length: Ref<number>;
  data: ShallowRef<U[]>;
  refresh: RefreshFn;
} {
  const { f, debug } = useLogger(component);

  let refreshLengthId = 0;
  let refreshDataId = 0;
  let skipOffsetWatch = false;

  const refreshers = ref(0);
  const length = ref(0);
  const data = shallowRef<U[]>([]);

  const loading = computed(() => refreshers.value > 0);

  async function refresh(refetchLength: boolean) {
    const filterSnapshot = toRaw(filter.value);
    const offsetSnapshot = offset.value;

    const lengthId = refetchLength ? ++refreshLengthId : null;
    const dataId = ++refreshDataId;

    debug(f`refreshing data for filter ${filterSnapshot} and offset ${offsetSnapshot}`);

    refreshers.value += 1;
    try {
      if (lengthId !== null) {
        const newLength = await fetchLength(filterSnapshot);
        if (lengthId === refreshLengthId) {
          length.value = newLength;
        }
        if (dataId !== refreshDataId) {
          return;
        }
      }

      const newData = await fetchData(filterSnapshot, offsetSnapshot, limit);
      if (dataId === refreshDataId) {
        data.value = newData;
      }

      postRefresh();
    } finally {
      refreshers.value -= 1;
    }
  }

  watch(
    filter,
    async () => {
      if (offset.value !== 0) {
        skipOffsetWatch = true;
        offset.value = 0;
      }
      await refresh(true);
    },
    { deep: true },
  );

  watch(offset, async () => {
    if (skipOffsetWatch) {
      skipOffsetWatch = false;
      return;
    }
    await refresh(false);
  });

  onMounted(() => refresh(true));

  return { loading, length, data, refresh };
}
