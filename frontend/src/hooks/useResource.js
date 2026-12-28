import { useEffect, useRef, useState } from 'react';

export function useResource(loader, dependencies = []) {
  const key = JSON.stringify(dependencies);
  const loaderRef = useRef(loader);
  const [state, setState] = useState({ key: null, data: null, loading: true, error: '', errorStatus: null });

  useEffect(() => { loaderRef.current = loader; }, [loader]);

  useEffect(() => {
    let active = true;
    loaderRef.current()
      .then((data) => active && setState({ key, data, loading: false, error: '', errorStatus: null }))
      .catch((error) => active && setState({ key, data: null, loading: false, error: error.message || 'Data tidak dapat dimuat.', errorStatus: error.status || null }));
    return () => { active = false; };
  }, [key]);

  const reload = () => {
    setState((current) => ({ ...current, key, loading: true, error: '', errorStatus: null }));
    loaderRef.current()
      .then((data) => setState({ key, data, loading: false, error: '', errorStatus: null }))
      .catch((error) => setState({ key, data: null, loading: false, error: error.message || 'Data tidak dapat dimuat.', errorStatus: error.status || null }));
  };

  const matchesCurrentKey = state.key === key;
  return {
    data: matchesCurrentKey ? state.data : null,
    loading: !matchesCurrentKey || state.loading,
    error: matchesCurrentKey ? state.error : '',
    errorStatus: matchesCurrentKey ? state.errorStatus : null,
    reload,
  };
}
