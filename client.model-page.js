// Full-screen mobile model page and its opener.
// Package-local chunk of @local/dsh-mobile-composer, loaded on demand by
// client.js through require.async. Self-contained: it may require only
// platform modules, never another client*.js file.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.model-page.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const SESSION_ATTR = 'data-mcomp-session';
    const SCOPE =
      '(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse)';
    const DESKTOP =
      'not ' + '((display-mode: standalone) or (display-mode: fullscreen) or (display-mode: minimal-ui) or ((hover:none) and (pointer:coarse)))';

    // ---- Mobile model page ------------------------------------------------
    // One full-screen page: every model in one list, and the current model's
    // effort levels always visible as a row of buttons above it. The page then closes and
    // the composer gets focus back. Data and submission go through the same
    // per-Session ModelDirectory the stock picker uses (ctx.modelDirectories,
    // from @deepseek-ai/dsh-client-ui-model-selection).
    const ReactDOMClient = require('react-dom/client');
    const ReactDOM = require('react-dom');
    const PAGE_CSS = [
      '.mcomp-page{position:fixed;inset:0;box-sizing:border-box;overflow:hidden;z-index:2000;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}',
      '.mcomp-head{display:flex;align-items:center;gap:8px;flex:none;padding:6px 8px 2px 14px}',
      '.mcomp-page-title{flex:1;font-size:15px;font-weight:600;line-height:30px}',
      '.mcomp-close{margin-left:auto;flex:none;width:30px;height:30px;display:grid;place-items:center;border:0;border-radius:999px;background:var(--dsw-specific-selector);color:inherit;font-size:13px;cursor:pointer}',
      '.mcomp-search{flex:none;margin:4px 10px;height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:16px;outline:none}',
      '.mcomp-list{flex:1;min-height:0;overflow-y:auto;padding:0 6px 12px;-webkit-overflow-scrolling:touch}',
      '.mcomp-group{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:7px;padding:6px 8px 2px;font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-base)}',
      '.mcomp-logo{flex:none;width:16px;height:16px;display:grid;place-items:center;color:var(--dsw-alias-label-primary)}',
      '.mcomp-logo svg{width:16px;height:16px}',
      '.mcomp-logo-initial{border-radius:4px;background:var(--dsw-alias-border-l3);font-size:10px;font-weight:700}',
      '.mcomp-model{width:100%;display:flex;align-items:center;gap:6px;min-height:30px;margin:0;padding:0 10px 0 31px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:14px;line-height:18px;text-align:left;cursor:pointer}',
      '.mcomp-model[data-selected]{background:var(--dsw-specific-selector)}',
      '.mcomp-model span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mcomp-foot{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid var(--dsw-alias-border-l2)}',
      '.mcomp-efforts{flex:1;min-width:0;display:flex;align-items:center;gap:8px}',
      '.mcomp-effort-step{flex:none;width:36px;height:30px;display:grid;place-items:center;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;touch-action:manipulation}',
      '.mcomp-effort-value{flex:1;min-width:0;padding-left:4px;text-align:left;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mcomp-effort-value small{display:block;font-size:10px;font-weight:400;color:var(--dsw-alias-label-tertiary)}',
      '.mcomp-page button:disabled{opacity:.5}',
      '.mcomp-note{padding:8px 14px;font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.mcomp-error{margin:4px 10px;padding:6px 8px;border-radius:8px;font-size:12px;background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}',
      // Settings shown above the model list (the stock popup's other entries).
      '.mcomp-setting{display:flex;align-items:center;gap:10px;min-height:36px;margin:0 8px 4px;padding:0 4px}',
      '.mcomp-setting-label{flex:1;min-width:0;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '.mcomp-setting-error{margin:0 8px 4px;font-size:12px;color:var(--dsw-alias-state-error-primary)}',
      '.mcomp-switch{position:relative;flex:none;width:38px;height:22px;padding:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer}',
      '.mcomp-switch[aria-checked="true"]{background:var(--dsw-alias-state-business-primary)}',
      '.mcomp-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .12s}',
      '.mcomp-switch[aria-checked="true"]::after{transform:translateX(16px)}',
      '.mcomp-switch:disabled{opacity:.5}',
      '.mcomp-setting-value{flex:none;height:26px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;cursor:pointer}',
      '.mcomp-setting-value:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
    ].join('');
    // Desktop: a popover opened at the model button (placed by script: its
    // bottom edge just above the button, its left edge on the button's), with
    // search, the effort levels as one-click chips, the model list and the
    // settings. Escape or a click outside closes it.
    const PAGE_DESKTOP_CSS = [
      '.mcomp-page.mcomp-pop{inset:auto;width:380px;max-width:calc(100vw - 16px);padding:6px 0 0;border-radius:14px;background:var(--dsw-specific-menu,var(--dsw-specific-input-major));box-shadow:0 0 0 .5px var(--dsw-alias-border-l2),0 16px 48px rgba(0,0,0,.45);animation:mcomp-pop-in .12s ease-out;transform-origin:bottom left}',
      '@keyframes mcomp-pop-in{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}',
      '.mcomp-pop .mcomp-head,.mcomp-pop .mcomp-foot{display:none}',
      '.mcomp-pop .mcomp-search{margin:2px 8px 6px;height:32px;font-size:13px;border-radius:8px}',
      '.mcomp-pop .mcomp-group{padding-top:8px;background:var(--dsw-specific-menu,var(--dsw-specific-input-major))}',
      '.mcomp-pop .mcomp-list{padding:0 6px 6px}',
      '.mcomp-model{min-height:28px;font-size:13px}',
      '.mcomp-model:is(:hover,:focus-visible):not([data-selected]){background:var(--dsw-alias-interactive-bg-hover);outline:none}',
      '.mcomp-model:focus-visible{outline:none;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l3)}',
      '.mcomp-model small{flex:none;color:var(--dsw-alias-label-tertiary);font-size:11px}',
      '.mcomp-seg{display:flex;align-items:center;gap:4px;margin:0 8px 6px;padding:3px;border-radius:9px;background:var(--dsw-specific-selector)}',
      '.mcomp-seg-label{flex:none;padding:0 6px 0 5px;color:var(--dsw-alias-label-tertiary);font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase}',
      '.mcomp-seg-btn{flex:1 1 0;min-width:0;height:26px;padding:0 4px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}',
      '.mcomp-seg-btn:hover:not(:disabled){color:var(--dsw-alias-label-primary)}',
      '.mcomp-seg-btn[aria-checked="true"]{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.3)}',
      '.mcomp-pop-settings{flex:none;padding:4px 0 2px;border-top:1px solid var(--dsw-alias-border-l2)}',
      '.mcomp-pop-settings:empty{display:none}',
      '.mcomp-pop .mcomp-setting{min-height:32px}',
    ].join('');

    // Provider logos for the group headers, matched on the group's id and
    // name (then on its models, for routers that mix providers). The marks
    // are the official brand logos as published by LobeHub Icons
    // (@lobehub/icons-static-svg, MIT). An unknown provider gets a neutral
    // chip with its initial.
    const LOGO_SVG = {
      "deepseek": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z\" fill=\"#4D6BFE\"></path></svg>",
      "claude": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></svg>",
      "openai": "<svg aria-hidden=\"true\" focusable=\"false\" fill=\"currentColor\" fill-rule=\"evenodd\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>",
      "qwen": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z\" fill=\"#082dff\"></path></svg>",
      "zhipu": "<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M11.991 23.503a.24.24 0 00-.244.248.24.24 0 00.244.249.24.24 0 00.245-.249.24.24 0 00-.22-.247l-.025-.001zM9.671 5.365a1.697 1.697 0 011.099 2.132l-.071.172-.016.04-.018.054c-.07.16-.104.32-.104.498-.035.71.47 1.279 1.186 1.314h.366c1.309.053 2.338 1.173 2.286 2.523-.052 1.332-1.152 2.38-2.478 2.327h-.174c-.715.018-1.274.64-1.239 1.368 0 .124.018.23.053.337.209.373.54.658.96.8.75.23 1.517-.125 1.9-.782l.018-.035c.402-.64 1.17-.96 1.92-.711.854.284 1.378 1.226 1.099 2.167a1.661 1.661 0 01-2.077 1.102 1.711 1.711 0 01-.907-.711l-.017-.035c-.2-.323-.463-.58-.851-.711l-.056-.018a1.646 1.646 0 00-1.954.746 1.66 1.66 0 01-1.065.764 1.677 1.677 0 01-1.989-1.279c-.209-.906.332-1.83 1.257-2.043a1.51 1.51 0 01.296-.035h.018c.68-.071 1.151-.622 1.116-1.333a1.307 1.307 0 00-.227-.693 2.515 2.515 0 01-.366-1.403 2.39 2.39 0 01.366-1.208c.14-.195.21-.444.227-.693.018-.71-.506-1.261-1.186-1.332l-.07-.018a1.43 1.43 0 01-.299-.07l-.05-.019a1.7 1.7 0 01-1.047-2.114 1.68 1.68 0 012.094-1.101zm-5.575 10.11c.26-.264.639-.367.994-.27.355.096.633.379.728.74.095.362-.007.748-.267 1.013-.402.41-1.053.41-1.455 0a1.062 1.062 0 010-1.482zm14.845-.294c.359-.09.738.024.992.297.254.274.344.665.237 1.025-.107.36-.396.634-.756.718-.551.128-1.1-.22-1.23-.781a1.05 1.05 0 01.757-1.26zm-.064-4.39c.314.32.49.753.49 1.206 0 .452-.176.886-.49 1.206-.315.32-.74.5-1.185.5-.444 0-.87-.18-1.184-.5a1.727 1.727 0 010-2.412 1.654 1.654 0 012.369 0zm-11.243.163c.364.484.447 1.128.218 1.691a1.665 1.665 0 01-2.188.923c-.855-.36-1.26-1.358-.907-2.228a1.68 1.68 0 011.33-1.038c.593-.08 1.183.169 1.547.652zm11.545-4.221c.368 0 .708.2.892.524.184.324.184.724 0 1.048a1.026 1.026 0 01-.892.524c-.568 0-1.03-.47-1.03-1.048 0-.579.462-1.048 1.03-1.048zm-14.358 0c.368 0 .707.2.891.524.184.324.184.724 0 1.048a1.026 1.026 0 01-.891.524c-.569 0-1.03-.47-1.03-1.048 0-.579.461-1.048 1.03-1.048zm10.031-1.475c.925 0 1.675.764 1.675 1.706s-.75 1.705-1.675 1.705-1.674-.763-1.674-1.705c0-.942.75-1.706 1.674-1.706zm-2.626-.684c.362-.082.653-.356.761-.718a1.062 1.062 0 00-.238-1.028 1.017 1.017 0 00-.996-.294c-.547.14-.881.7-.752 1.257.13.558.675.907 1.225.783zm0 16.876c.359-.087.644-.36.75-.72a1.062 1.062 0 00-.237-1.019 1.018 1.018 0 00-.985-.301 1.037 1.037 0 00-.762.717c-.108.361-.017.754.239 1.028.245.263.606.377.953.305l.043-.01zM17.19 3.5a.631.631 0 00.628-.64c0-.355-.279-.64-.628-.64a.631.631 0 00-.628.64c0 .355.28.64.628.64zm-10.38 0a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64a.631.631 0 00-.628.64c0 .355.279.64.628.64zm-5.182 7.852a.631.631 0 00-.628.64c0 .354.28.639.628.639a.63.63 0 00.627-.606l.001-.034a.62.62 0 00-.628-.64zm5.182 9.13a.631.631 0 00-.628.64c0 .355.279.64.628.64a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64zm10.38.018a.631.631 0 00-.628.64c0 .355.28.64.628.64a.631.631 0 00.628-.64c0-.355-.279-.64-.628-.64zm5.182-9.148a.631.631 0 00-.628.64c0 .354.279.639.628.639a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64zm-.384-4.992a.24.24 0 00.244-.249.24.24 0 00-.244-.249.24.24 0 00-.244.249c0 .142.122.249.244.249zM11.991.497a.24.24 0 00.245-.248A.24.24 0 0011.99 0a.24.24 0 00-.244.249c0 .133.108.236.223.247l.021.001zM2.011 6.36a.24.24 0 00.245-.249.24.24 0 00-.244-.249.24.24 0 00-.244.249.24.24 0 00.244.249zm0 11.263a.24.24 0 00-.243.248.24.24 0 00.244.249.24.24 0 00.244-.249.252.252 0 00-.244-.248zm19.995-.018a.24.24 0 00-.245.248.24.24 0 00.245.25.24.24 0 00.244-.25.252.252 0 00-.244-.248z\" fill=\"#3859FF\" fill-rule=\"nonzero\"></path></svg>"
    };
    const LOGOS = [
      { test: /deepseek/, svg: LOGO_SVG.deepseek },
      { test: /claude|anthropic/, svg: LOGO_SVG.claude },
      { test: /chatgpt|openai|codex|gpt/, svg: LOGO_SVG.openai },
      { test: /qwen/, svg: LOGO_SVG.qwen },
      { test: /glm|zhipu|z\.ai/, svg: LOGO_SVG.zhipu },
    ];
    const ProviderLogo = ({ group, name }) => {
      const key = (group.id + ' ' + name).toLowerCase();
      const models = group.models.map((m) => (m.id + ' ' + m.name).toLowerCase()).join(' ');
      const hit = LOGOS.find((logo) => logo.test.test(key)) ?? LOGOS.find((logo) => logo.test.test(models));
      if (hit !== undefined) return h('span', { className: 'mcomp-logo', 'aria-hidden': true, dangerouslySetInnerHTML: { __html: hit.svg } });
      return h('span', { className: 'mcomp-logo mcomp-logo-initial', 'aria-hidden': true }, name.trim().charAt(0).toUpperCase());
    };

    const providerRank = (id) => (id === 'deepseek-account' ? 0 : id === 'deepseek-official' ? 1 : 2);
    // Effort chips for one model; a model with no declared default also offers
    // "Default" (no effort sent, the provider decides), as the stock menu does.
    const effortsOf = (model) => {
      const r = model.reasoning;
      if (r === undefined) return [];
      const list = r.efforts.map((e) => ({ key: e.id, effort: e.id, label: e.name }));
      return r.defaultEffort === undefined ? [{ key: '', effort: undefined, label: 'Default' }, ...list] : list;
    };
    // Effort levels of the Session's current model, the active one's index, and
    // the selection that switches to the level at a given index (undefined when
    // out of range). Shared by the phone page and the desktop stepper.
    const effortStateOf = (state) => {
      const current = state.current;
      const currentModel =
        current === null
          ? undefined
          : state.groups.find((g) => g.id === current.provider)?.models.find((m) => m.id === current.model);
      const efforts = currentModel === undefined ? [] : effortsOf(currentModel);
      const activeEffort = current?.reasoningEffort ?? currentModel?.reasoning?.defaultEffort;
      const activeIndex = efforts.findIndex((level) => level.effort === activeEffort);
      const selectionAt = (index) => {
        const level = efforts[index];
        if (level === undefined || current === null) return undefined;
        return {
          provider: current.provider,
          model: current.model,
          ...(level.effort === undefined ? {} : { reasoningEffort: level.effort }),
        };
      };
      return { efforts, activeIndex, selectionAt };
    };
    // Case-insensitive ordered-subsequence match, like the stock search.
    const fuzzy = (name, query) => {
      let i = 0;
      const hay = name.toLowerCase();
      for (const ch of query.toLowerCase()) {
        i = hay.indexOf(ch, i);
        if (i === -1) return false;
        i += 1;
      }
      return true;
    };
    const focusComposer = (card) => {
      const editor =
        card?.querySelector('[role="textbox"][data-lexical-editor="true"]') ??
        document.querySelector('[role="textbox"][data-lexical-editor="true"]');
      if (editor instanceof HTMLElement) editor.focus({ preventScroll: true });
    };
    // Bring the chat that owns this composer card to its newest message. Every
    // scrollable ancestor of the card is pinned to its end (the conversation
    // body normally, but this also covers layouts where an outer box scrolls).
    // The chat's "Back to bottom" button is pressed first when shown, so the
    // chat re-arms its own tail following and does not pull the view back.
    const scrollChatToEnd = (card) => {
      if (!(card instanceof Element) || !card.isConnected) return;
      const conversation = card.closest('[data-conversation-scroll]');
      const toBottom = conversation?.querySelector('.EvIC1a_toBottom');
      if (toBottom instanceof HTMLElement) toBottom.click();
      for (let el = card.parentElement; el !== null; el = el.parentElement) {
        const overflowY = getComputedStyle(el).overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
          el.scrollTop = el.scrollHeight;
        }
      }
    };
    // Keep pinning for ~1s: the keyboard opening, the new model label and the
    // chat's own layout passes all move the end after the first jump.
    const keepChatAtEnd = (card) => {
      const until = performance.now() + 1000;
      const step = () => {
        scrollChatToEnd(card);
        if (performance.now() < until) requestAnimationFrame(step);
      };
      step();
    };

    // Teamwork switch (the stock model menu's "Enable agent teamwork"), using
    // the Session's projections and the agentTeams remote.
    function TeamSetting({ sessionId, hooks, agentTeams }) {
      const addressedChild = hooks?.useSession ? hooks.useSession((snap) => snap.subagent !== null) : false;
      const listedChild = hooks?.useSessions ? hooks.useSessions((state) => state.byId[sessionId]?.origin === 'subagent') : false;
      const mode = hooks?.useProjection ? hooks.useProjection('agentTeam') : undefined;
      const [pending, setPending] = React.useState(false);
      const [error, setError] = React.useState('');
      if (addressedChild || listedChild || mode === undefined || agentTeams === undefined || agentTeams === null) return null;
      const toggle = () => {
        if (pending) return;
        setPending(true);
        setError('');
        Promise.resolve(agentTeams.setEnabled(sessionId, !mode.enabled)).then(
          (result) => {
            if (result && result.ok === false) setError(result.error?.message ?? 'Could not change agent teamwork');
          },
          (failure) => setError(failure && failure.message ? failure.message : String(failure)),
        ).then(() => setPending(false));
      };
      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'mcomp-setting' },
          h('span', { className: 'mcomp-setting-label' }, 'Enable agent teamwork'),
          h('button', {
            type: 'button',
            role: 'switch',
            className: 'mcomp-switch',
            'aria-checked': mode.enabled === true,
            'aria-label': 'Enable agent teamwork',
            disabled: pending,
            onClick: toggle,
          }),
        ),
        error === '' ? null : h('div', { className: 'mcomp-setting-error', role: 'alert' }, error),
      );
    }

    // Desktop: the composer hides the access-mode control while it is Full
    // access. This row shows the current mode and, on click, closes the
    // dialog and opens the stock access menu from its (re-shown) control.
    const accessTrigger = (card) => card?.querySelector('.iWlSmW_trigger') ?? null;
    const accessLabel = (trigger) => (trigger?.getAttribute('aria-label') ?? '').replace(/^.*current:\s*/, '');
    const openAccessMenu = (card) => {
      const root = document.documentElement;
      root.setAttribute('data-mcomp-show-access', '');
      requestAnimationFrame(() => {
        const trigger = accessTrigger(card);
        if (trigger === null) {
          root.removeAttribute('data-mcomp-show-access');
          return;
        }
        trigger.click();
        // Hide it again once its menu has closed.
        let seen = false;
        const started = performance.now();
        const watch = () => {
          const open = trigger.getAttribute('aria-expanded') === 'true';
          if (open) seen = true;
          if ((seen && !open) || (!seen && performance.now() - started > 1500)) {
            root.removeAttribute('data-mcomp-show-access');
            return;
          }
          setTimeout(watch, 150);
        };
        setTimeout(watch, 150);
      });
    };
    function AccessSetting({ card, onClose }) {
      if (!window.matchMedia(DESKTOP).matches) return null;
      const trigger = accessTrigger(card);
      if (trigger === null) return null;
      return h(
        'div',
        { className: 'mcomp-setting' },
        h('span', { className: 'mcomp-setting-label' }, 'Access mode'),
        h(
          'button',
          {
            type: 'button',
            className: 'mcomp-setting-value',
            onClick: () => {
              onClose(false);
              openAccessMenu(card);
            },
          },
          accessLabel(trigger) || 'Change',
          ' \u203A',
        ),
      );
    }

    function ModelPage({ directory, sessionId, hooks, agentTeams, card, anchor, onPick, onEffort, onClose }) {
      const pop = anchor != null;
      const state = React.useSyncExternalStore(
        (fn) => directory.store.subscribe(fn),
        () => directory.store.getSnapshot(),
      );
      const [query, setQuery] = React.useState('');
      const listRef = React.useRef(null);
      const pageRef = React.useRef(null);
      React.useEffect(() => {
        directory.load().catch(() => {});
        const onKey = (event) => event.key === 'Escape' && onClose();
        const onDown = (event) => {
          if (!(event.target instanceof Node) || pageRef.current === null || pageRef.current.contains(event.target)) return;
          // A press on the model button itself is left to its click, which
          // toggles the popover.
          if (anchor?.contains(event.target)) return;
          onClose();
        };
        const onResize = () => pop && onClose(false);
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onDown, true);
        window.addEventListener('resize', onResize);
        return () => {
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('pointerdown', onDown, true);
          window.removeEventListener('resize', onResize);
        };
      }, [directory, onClose]);
      // Popover: sit on the model button, opening upwards (the composer is at
      // the bottom), or downwards when there is more room below.
      const [place, setPlace] = React.useState(null);
      React.useLayoutEffect(() => {
        if (!pop) return;
        const a = anchor.getBoundingClientRect();
        const width = Math.min(380, window.innerWidth - 16);
        const left = Math.max(8, Math.min(a.left, window.innerWidth - width - 8));
        const above = a.top - 8;
        const below = window.innerHeight - a.bottom - 8;
        setPlace(
          above >= below
            ? { left, bottom: window.innerHeight - a.top + 6, maxHeight: Math.min(560, above - 6) }
            : { left, top: a.bottom + 6, maxHeight: Math.min(560, below - 6) },
        );
      }, [anchor]);
      React.useLayoutEffect(() => {
        listRef.current?.querySelector('[data-selected]')?.scrollIntoView({ block: 'center' });
        if (pop) pageRef.current?.querySelector('.mcomp-search')?.focus({ preventScroll: true });
      }, [place === null]);

      const { current, pending } = state;
      const busy = pending !== null;
      const groups = [...state.groups].sort((l, r) => providerRank(l.id) - providerRank(r.id));
      const total = groups.reduce((n, g) => n + g.models.length, 0);
      const q = query.trim();
      const pick = (provider, model, effort) =>
        onPick({ provider, model, ...(effort === undefined ? {} : { reasoningEffort: effort }) });
      const rows = [];
      for (const group of groups) {
        const models = q === '' ? group.models : group.models.filter((m) => fuzzy(m.name, q));
        if (models.length === 0) continue;
        const groupName = group.id === 'deepseek-account' ? 'DeepSeek Account' : group.name;
        rows.push(h('div', { key: 'g:' + group.id, className: 'mcomp-group' }, h(ProviderLogo, { group, name: groupName }), groupName));
        for (const model of models) {
          const selected = current !== null && current.provider === group.id && current.model === model.id;
          rows.push(
            h(
              'button',
              {
                key: 'm:' + group.id + '/' + model.id,
                type: 'button',
                className: 'mcomp-model',
                role: 'menuitemradio',
                'aria-checked': selected,
                'data-selected': selected ? '' : undefined,
                disabled: busy,
                // A new model starts at its default effort; the current one keeps its effort.
                onClick: () =>
                  pick(group.id, model.id, selected ? current.reasoningEffort : model.reasoning?.defaultEffort),
              },
              h('span', null, model.name),
              selected ? h('b', { 'aria-hidden': true }, '\u2713') : null,
            ),
          );
        }
      }

      const { efforts, activeIndex, selectionAt } = effortStateOf(state);
      // Desktop popover: the effort levels of the current model as one row of
      // chips; one click sets the level and the popover stays open.
      const effortChips =
        !pop || efforts.length < 2
          ? null
          : h(
              'div',
              { className: 'mcomp-seg', role: 'radiogroup', 'aria-label': 'Reasoning effort' },
              h('span', { className: 'mcomp-seg-label', 'aria-hidden': true }, 'Effort'),
              efforts.map((level, index) =>
                h(
                  'button',
                  {
                    key: level.key,
                    type: 'button',
                    role: 'radio',
                    className: 'mcomp-seg-btn',
                    'aria-checked': index === activeIndex,
                    title: level.label,
                    disabled: busy,
                    onClick: () => {
                      const selection = selectionAt(index);
                      if (selection !== undefined && index !== activeIndex) onEffort(selection);
                    },
                  },
                  level.label,
                ),
              ),
            );
      // Keyboard in the popover: arrows move through the models, Enter in the
      // search field picks the first match.
      const models = () => [...(listRef.current?.querySelectorAll('.mcomp-model:not(:disabled)') ?? [])];
      const onSearchKey = (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          models()[0]?.focus();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          models()[0]?.click();
        }
      };
      const onListKey = (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        const list = models();
        const at = list.indexOf(document.activeElement);
        if (at === -1) return;
        event.preventDefault();
        if (event.key === 'ArrowUp' && at === 0) {
          pageRef.current?.querySelector('.mcomp-search')?.focus();
          return;
        }
        list[Math.min(list.length - 1, Math.max(0, at + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus();
      };

      // Effort of the current model as a down/up stepper. Levels are ordered
      // lowest first, so up moves to the next index. Stepping keeps the page
      // open; only picking a model or Close dismisses it.
      const step = (delta) => {
        const selection = selectionAt(activeIndex + delta);
        if (selection !== undefined) onEffort(selection);
      };
      const stepButton = (delta, glyph, label) =>
        h(
          'button',
          {
            type: 'button',
            className: 'mcomp-effort-step',
            'aria-label': label,
            disabled: busy || efforts[activeIndex + delta] === undefined,
            onClick: () => step(delta),
          },
          glyph,
        );
      const effortBar =
        efforts.length === 0
          ? null
          : h(
              'div',
              { className: 'mcomp-efforts', role: 'group', 'aria-label': 'Reasoning effort' },
              // Level on the left, both steps together on the right, next to
              // Close, so one thumb reaches all of them.
              h(
                'div',
                { className: 'mcomp-effort-value', 'aria-live': 'polite' },
                h('small', null, 'Effort'),
                activeIndex === -1 ? '\u2014' : efforts[activeIndex].label,
              ),
              stepButton(-1, '\u25BC', 'Lower reasoning effort'),
              stepButton(1, '\u25B2', 'Raise reasoning effort'),
            );

      const settings = [h(TeamSetting, { key: 'team', sessionId, hooks, agentTeams }), h(AccessSetting, { key: 'access', card, onClose })];
      return h(
        'div',
        {
          ref: pageRef,
          className: pop ? 'mcomp-page mcomp-pop' : 'mcomp-page',
          role: 'dialog',
          'aria-modal': !pop,
          'aria-label': 'Model',
          style: pop
            ? place === null
              ? { left: 0, bottom: 0, visibility: 'hidden' }
              : { left: place.left + 'px', ...(place.bottom === undefined ? { top: place.top + 'px' } : { bottom: place.bottom + 'px' }), maxHeight: place.maxHeight + 'px' }
            : undefined,
        },
        h('div', { className: 'mcomp-head' }, h('div', { className: 'mcomp-page-title' }, 'Model')),
        // Phone: never auto-focused, so the keyboard stays down until the field
        // is tapped. Desktop popover: always shown and focused.
        pop || total > 6
          ? h('input', {
              className: 'mcomp-search',
              type: 'search',
              placeholder: 'Search models\u2026',
              'aria-label': 'Search models',
              value: query,
              onChange: (event) => setQuery(event.target.value),
              onKeyDown: pop ? onSearchKey : undefined,
            })
          : null,
        effortChips,
        state.error === null ? null : h('div', { className: 'mcomp-error', role: 'alert' }, state.error),
        ...state.failures.map((f) => h('div', { key: 'f:' + f.id, className: 'mcomp-error' }, f.name + ' failed to load: ' + f.message)),
        pop ? null : settings,
        total === 0 ? h('div', { className: 'mcomp-note' }, state.status === 'loading' ? 'Loading models\u2026' : 'No models available.') : null,
        h('div', { ref: listRef, className: 'mcomp-list', role: 'menu', onKeyDown: pop ? onListKey : undefined }, rows),
        total > 0 && rows.length === 0 ? h('div', { className: 'mcomp-note' }, 'No matching models.') : null,
        pop ? h('div', { className: 'mcomp-pop-settings' }, settings) : null,
        // Bottom bar within thumb reach: current model's effort levels, then Close.
        h(
          'div',
          { className: 'mcomp-foot' },
          effortBar,
          h('button', { type: 'button', className: 'mcomp-close', 'aria-label': 'Close', onClick: onClose }, '\u2715'),
        ),
      );
    }

    // ---- Desktop effort stepper -------------------------------------------
    // Desktop keeps the stock model popup; this adds "▼ level ▲" beside it in
    // the composer tool row. Hidden in phone/PWA windows, where the model page
    // carries the same stepper.
    const STEPPER_CSS = [
      '.mcomp-dstep{display:inline-flex;align-items:center;gap:0;height:30px;padding:0;border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:13px;user-select:none}',
      '.mcomp-dstep button{width:22px;height:28px;display:grid;place-items:center;padding:0;border:0;border-radius:6px;background:transparent;color:inherit;font-size:17px;line-height:1;cursor:pointer}',
      '.mcomp-dstep button:hover:not(:disabled){background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary)}',
      '.mcomp-dstep button:disabled{opacity:.35;cursor:default}',
      // Fixed-width label: the arrow buttons stay put whatever the level's text
      // is (Default, Xhigh, ...).
      '.mcomp-dstep .mcomp-dstep-level{flex:none;width:4.6em;height:28px;padding:0 2px;box-sizing:border-box;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mcomp-dstep .mcomp-dstep-level[aria-expanded="true"]{background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary)}',
      // Effort list opened from the level label. Portaled to the body and
      // placed above the label, since the composer sits at the bottom.
      '.mcomp-dmenu{position:fixed;z-index:1200;box-sizing:border-box;min-width:160px;padding:6px;border-radius:12px;background:var(--dsw-specific-menu,var(--dsw-specific-input-major));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,none);backdrop-filter:var(--dsw-menu-backdrop-filter,none);box-shadow:0 0 0 .5px var(--dsw-alias-border-l2),0 10px 30px rgba(0,0,0,.32);color:var(--dsw-alias-label-primary);font-size:14px;line-height:18px}',
      '.mcomp-dmenu-title{padding:5px 9px 4px;color:var(--dsw-alias-label-tertiary);font-size:12px}',
      '.mcomp-dmenu-item{display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 12px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}',
      '.mcomp-dmenu-item:is(:hover,:focus-visible){background:var(--dsw-alias-interactive-bg-hover);outline:none}',
      '.mcomp-dmenu-item span{flex:1 1 auto;white-space:nowrap}',
      '.mcomp-dmenu-item[aria-checked="true"]{color:var(--dsw-alias-state-business-primary)}',
      '.mcomp-dmenu-item:disabled{opacity:.5;cursor:default}',
      // The stepper already shows the level, so the model button drops its
      // own effort label while the stepper is there. Phone/PWA windows hide
      // the stepper and keep the label (stock display: block).
      '.uV2eYG_row:has(.mcomp-dstep) ._7KE1Ra_triggerEffort{display:none}',
      '@media ' + SCOPE + '{.mcomp-dstep{display:none}.uV2eYG_row:has(.mcomp-dstep) ._7KE1Ra_triggerEffort{display:block}}',
    ].join('');

    function makeEffortStepper(modelDirectories) {
      return function EffortStepper({ sessionId }) {
        const directory = React.useMemo(() => {
          try {
            return modelDirectories.directoryFor(sessionId);
          } catch {
            return null;
          }
        }, [sessionId]);
        const state = React.useSyncExternalStore(
          (fn) => (directory === null ? () => {} : directory.store.subscribe(fn)),
          () => (directory === null ? null : directory.store.getSnapshot()),
        );
        React.useEffect(() => {
          directory?.load().catch(() => {});
        }, [directory]);
        const [open, setOpen] = React.useState(false);
        const levelRef = React.useRef(null);
        if (state === null) return null;
        const { efforts, activeIndex, selectionAt } = effortStateOf(state);
        if (efforts.length < 2) return null;
        const busy = state.pending !== null;
        const button = (delta, glyph, label) => {
          const selection = selectionAt(activeIndex + delta);
          return h(
            'button',
            {
              type: 'button',
              'aria-label': label,
              title: label,
              disabled: busy || activeIndex === -1 || selection === undefined,
              onClick: () => directory.select(selection).catch(() => {}),
            },
            glyph,
          );
        };
        return h(
          'div',
          { className: 'mcomp-dstep', role: 'group', 'aria-label': 'Reasoning effort' },
          button(-1, '\u25BC', 'Lower reasoning effort'),
          h(
            'button',
            {
              ref: levelRef,
              type: 'button',
              className: 'mcomp-dstep-level',
              'aria-haspopup': 'menu',
              'aria-expanded': open,
              'aria-live': 'polite',
              title: 'Choose reasoning effort',
              disabled: busy,
              onClick: () => setOpen((was) => !was),
            },
            activeIndex === -1 ? '\u2014' : efforts[activeIndex].label,
          ),
          button(1, '\u25B2', 'Raise reasoning effort'),
          open &&
            h(EffortMenu, {
              anchor: levelRef.current,
              efforts,
              activeIndex,
              busy,
              onPick: (index) => {
                setOpen(false);
                levelRef.current?.focus();
                const selection = selectionAt(index);
                if (selection !== undefined && index !== activeIndex) directory.select(selection).catch(() => {});
              },
              onClose: (refocus) => {
                setOpen(false);
                if (refocus) levelRef.current?.focus();
              },
            }),
        );
      };
    }

    // The effort list under the level label: one entry per level of the
    // current model, the active one checked. Closes on a pick, Escape, a press
    // outside, the wheel outside it and resize.
    function EffortMenu({ anchor, efforts, activeIndex, busy, onPick, onClose }) {
      const ref = React.useRef(null);
      const [pos, setPos] = React.useState(null);
      React.useLayoutEffect(() => {
        if (anchor == null || ref.current === null) return;
        const a = anchor.getBoundingClientRect();
        const r = ref.current.getBoundingClientRect();
        const x = Math.max(8, Math.min(a.left + a.width / 2 - r.width / 2, window.innerWidth - r.width - 8));
        const above = a.top - r.height - 6;
        setPos({ x, y: above >= 8 ? above : Math.min(a.bottom + 6, window.innerHeight - r.height - 8) });
        const items = ref.current.querySelectorAll('.mcomp-dmenu-item');
        (items[activeIndex] ?? items[0])?.focus({ preventScroll: true });
      }, [anchor]);
      React.useEffect(() => {
        const inside = (event) => event.target instanceof Node && (ref.current?.contains(event.target) || anchor?.contains(event.target));
        const onDown = (event) => {
          if (!inside(event)) onClose(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose(true);
            return;
          }
          if (event.key === 'Tab') {
            onClose(false);
            return;
          }
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
          if (!ref.current?.contains(document.activeElement)) return;
          event.preventDefault();
          const items = [...ref.current.querySelectorAll('.mcomp-dmenu-item')];
          const at = items.indexOf(document.activeElement);
          const next =
            event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items[next]?.focus();
        };
        const onWheel = (event) => {
          if (!inside(event)) onClose(false);
        };
        const onResize = () => onClose(false);
        document.addEventListener('pointerdown', onDown, true);
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('wheel', onWheel, { capture: true, passive: true });
        window.addEventListener('resize', onResize);
        return () => {
          document.removeEventListener('pointerdown', onDown, true);
          document.removeEventListener('keydown', onKey, true);
          document.removeEventListener('wheel', onWheel, true);
          window.removeEventListener('resize', onResize);
        };
      }, [anchor, onClose]);
      return ReactDOM.createPortal(
        h(
          'div',
          {
            ref,
            className: 'mcomp-dmenu',
            role: 'menu',
            'aria-label': 'Reasoning effort',
            style: pos === null ? { left: 0, top: 0, visibility: 'hidden' } : { left: pos.x + 'px', top: pos.y + 'px' },
          },
          h('div', { className: 'mcomp-dmenu-title', 'aria-hidden': true }, 'Reasoning effort'),
          efforts.map((level, index) =>
            h(
              'button',
              {
                key: level.key,
                type: 'button',
                role: 'menuitemradio',
                className: 'mcomp-dmenu-item',
                'aria-checked': index === activeIndex,
                disabled: busy,
                onClick: () => onPick(index),
              },
              h('span', null, level.label),
              index === activeIndex ? '\u2713' : null,
            ),
          ),
        ),
        document.body,
      );
    }

    function installEffortStepper(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/effort-stepper';
        style.textContent = STEPPER_CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: effort stepper styles');
      ctx.inject(['modelDirectories'], (scope) =>
        ctx.slots.inject('conversation.input.right', () =>
          ctx.slots.register(
            { name: 'conversation.input.right', id: 'mobile-composer-effort-stepper', order: -10, label: 'Reasoning effort' },
            makeEffortStepper(scope.modelDirectories),
          ),
        ),
      );
    }

    // A capture-phase click on the stock model trigger opens the page instead of
    // the stock popup, for the Session tagged on its composer card.
    // Slot-injected Session hooks (useProjection, useSession, useSessions)
    // for the page, which is rendered outside the slot tree.
    const sessionHooks = new Map();
    function ModelPageHooks(props) {
      sessionHooks.set(props.sessionId, props);
      React.useEffect(
        () => () => {
          if (sessionHooks.get(props.sessionId) === props) sessionHooks.delete(props.sessionId);
        },
        [props.sessionId, props],
      );
      return null;
    }

    function installModelPage(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/model-page';
        style.textContent = PAGE_CSS + '@media ' + DESKTOP + '{' + PAGE_DESKTOP_CSS + '}';
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: model page styles');
      ctx.slots.inject('conversation.input.right', () =>
        ctx.slots.register(
          { name: 'conversation.input.right', id: 'mobile-composer-model-hooks', order: 901, label: 'Model page session hooks' },
          ModelPageHooks,
        ),
      );

      ctx.inject(['modelDirectories'], (scope) => {
        let host = null;
        const close = (refocus) => {
          if (host === null) return;
          const { root, node, card } = host;
          host = null;
          root.unmount();
          node.remove();
          if (refocus) focusComposer(card);
        };
        const open = (trigger) => {
          // Desktop: a second click on the button closes the popover.
          if (host !== null && host.anchor === trigger) {
            close(true);
            return true;
          }
          const card = trigger.closest('.uV2eYG_card');
          const sessionId = card?.getAttribute(SESSION_ATTR);
          if (!sessionId) return false;
          let directory;
          try {
            directory = scope.modelDirectories.directoryFor(sessionId);
          } catch {
            return false;
          }
          close(false);
          // Drop the keyboard here, inside the completed tap. Doing it on
          // pointerdown moved the layout under the finger and iOS cancelled
          // the tap. The stock root cancels mousedown, so the editor still
          // holds focus at this point.
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) active.blur();
          const node = document.createElement('div');
          node.dataset.mcompModelPage = '';
          document.body.appendChild(node);
          const root = ReactDOMClient.createRoot(node);
          const anchor = window.matchMedia(DESKTOP).matches ? trigger : null;
          host = { root, node, card, anchor };
          const onPick = (selection) => {
            // Focus inside the tap so iOS raises the keyboard for the composer.
            focusComposer(card);
            // Unmount after this event finishes; the page's own root is handling it.
            setTimeout(() => close(false), 0);
            keepChatAtEnd(card);
            directory.select(selection).then(() => keepChatAtEnd(card), () => {});
          };
          // Effort steps apply in place; the page stays open for further taps.
          const onEffort = (selection) => {
            directory.select(selection).catch(() => {});
          };
          root.render(
            h(ModelPage, {
              directory,
              sessionId,
              hooks: sessionHooks.get(sessionId) ?? null,
              agentTeams: ctx.get('remote.agentTeams') ?? null,
              card,
              anchor,
              onPick,
              onEffort,
              onClose: (refocus = true) => close(refocus),
            }),
          );
          return true;
        };
        const onClick = (event) => {
          const target = event.target;
          const trigger = target instanceof Element ? target.closest('._7KE1Ra_trigger') : null;
          if (trigger === null || trigger.disabled) return;
          // Swallow the tap before React sees it; on failure the stock popup opens.
          if (!open(trigger)) return;
          event.preventDefault();
          event.stopPropagation();
        };
        document.addEventListener('click', onClick, true);
        return () => {
          document.removeEventListener('click', onClick, true);
          close(false);
        };
      });
    }

    return { installModelPage, installEffortStepper };
  },
});
