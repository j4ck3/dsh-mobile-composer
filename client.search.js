// Session search on touch screens: archived sessions included, archived
// results open on tap. Package-local chunk of @local/dsh-mobile-composer,
// loaded on demand by client.js through require.async. Self-contained: it may
// require only platform modules, never another client*.js file.
//
// The stock sidebar search (dsh-client-ui-workspace) already matches message
// content through the Host's session index, and merges title matches with
// content hits. It leaves out archived sessions unless the list's view filter
// shows them, and refuses to open an archived result. While a query is typed
// this chunk switches the filter to "show" and restores the user's choice
// when the search ends. Tapping an archived result unarchives it, then opens
// it through the stock row click.
//
// The browser's injected props and each result's session id are read from
// React fibers (the rows carry no data attributes). Like the hashed class
// names elsewhere in this package, this breaks silently if the stock
// component is restructured; every lookup degrades to doing nothing.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.search.js',
  factory() {
    const SCOPE =
      '(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse)';
    const VIEW_KEY = 'dsh.workspace.view.v5';
    // Survives a reload mid-search, so a filter widened by this chunk is
    // restored on the next load instead of sticking at "show".
    const RESTORE_KEY = 'dsh-mobile-composer.search.restoreFilter';
    const PLACEHOLDER = 'Search sessions and messages';

    const fiberOf = (el) => {
      const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      return key === undefined ? undefined : el[key];
    };
    const browserProps = () => {
      const root = document.querySelector('.bhn1Oq_root');
      for (let f = root && fiberOf(root); f; f = f.return) {
        const p = f.memoizedProps;
        if (p && typeof p === 'object' && p.actions && typeof p.actions.setArchivedFilter === 'function' && p.searchSessions) return p;
      }
      return undefined;
    };
    const resultIdOf = (row) => {
      for (let f = fiberOf(row); f; f = f.return) {
        const result = f.memoizedProps?.result;
        if (result && typeof result.id === 'string') return result.id;
      }
      return undefined;
    };
    const currentFilter = () => {
      try {
        return JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}').archivedFilter ?? 'default';
      } catch {
        return 'default';
      }
    };
    const setFilter = (value) => {
      const props = browserProps();
      if (props === undefined) return false;
      props.actions.setArchivedFilter(value);
      return true;
    };
    const readRestore = () => {
      try {
        return sessionStorage.getItem(RESTORE_KEY);
      } catch {
        return null;
      }
    };
    const writeRestore = (value) => {
      try {
        if (value === null) sessionStorage.removeItem(RESTORE_KEY);
        else sessionStorage.setItem(RESTORE_KEY, value);
      } catch {
        /* private mode: a reload mid-search keeps the widened filter */
      }
    };

    function installSearch(ctx) {
      ctx.effect(() => {
        if (!window.matchMedia(SCOPE).matches) return () => {};
        let timer = 0;
        const query = () => {
          const input = document.querySelector('.bhn1Oq_searchInput');
          return input instanceof HTMLInputElement ? input.value.trim() : '';
        };
        // Widen while a query is present; restore once it is gone.
        const sync = () => {
          const input = document.querySelector('.bhn1Oq_searchInput');
          if (input instanceof HTMLInputElement && input.placeholder !== PLACEHOLDER) input.placeholder = PLACEHOLDER;
          const restore = readRestore();
          if (query() !== '') {
            if (restore === null && currentFilter() === 'default' && setFilter('show')) writeRestore('default');
          } else if (restore !== null && setFilter(restore)) {
            writeRestore(null);
          }
        };
        const later = () => {
          clearTimeout(timer);
          timer = setTimeout(sync, 80);
        };
        const onClick = (event) => {
          const target = event.target;
          if (!(target instanceof Element)) return later();
          const row = target.closest('.YDXeBa_searchResultRow.YDXeBa_archived');
          // The stock unarchive icon keeps its own behavior.
          if (row === null || target.closest('button') !== null) return later();
          const id = resultIdOf(row);
          const ui = ctx.get('uiWorkspace');
          if (id === undefined || ui === undefined) return later();
          event.preventDefault();
          event.stopPropagation();
          void openArchived(row, id, ui);
        };
        const openArchived = async (row, id, ui) => {
          try {
            await ui.unarchiveSession(id);
          } catch (error) {
            console.error('[dsh-mobile-composer] unarchive failed', error);
            return;
          }
          // Once the row re-renders as unarchived, the stock click opens it,
          // clears the query and reveals the row in the list.
          const deadline = performance.now() + 3000;
          while (performance.now() < deadline) {
            if (row.isConnected && !row.classList.contains('YDXeBa_archived')) {
              row.click();
              return;
            }
            await new Promise((resolve) => setTimeout(resolve, 60));
          }
          ui.openSession(id);
        };
        // A filter widened before a reload is put back on first sight of the
        // sidebar.
        sync();
        document.addEventListener('input', later, true);
        document.addEventListener('focusin', later, true);
        document.addEventListener('focusout', later, true);
        document.addEventListener('keydown', later, true);
        document.addEventListener('click', onClick, true);
        return () => {
          clearTimeout(timer);
          document.removeEventListener('input', later, true);
          document.removeEventListener('focusin', later, true);
          document.removeEventListener('focusout', later, true);
          document.removeEventListener('keydown', later, true);
          document.removeEventListener('click', onClick, true);
          const restore = readRestore();
          if (restore !== null && setFilter(restore)) writeRestore(null);
        };
      }, 'dsh-mobile-composer: session search');
    }

    return { installSearch };
  },
});
