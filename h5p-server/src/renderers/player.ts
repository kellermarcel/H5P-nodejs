import { IPlayerModel } from '../types';

export default (model: IPlayerModel): string => `<!doctype html>
<html class="h5p-iframe">
<head>
    <meta charset="utf-8">
    <link rel="icon" href="favicon.ico">
   
    ${model.styles
        .map((style) => `<link rel="stylesheet" href="${style}"/>`)
        .join('\n    ')}

    ${model.scripts
        .map((script) => `<script src="${script}"></script>`)
        .join('\n    ')}
    <script>
        window.H5PIntegration = ${JSON.stringify(model.integration, null, 2)};
    </script>
        <link rel="stylesheet" href="/h5p/core/styles/chipfabrik.css"/>
</head>
<body>
    <div class="h5p-content" data-content-id="${model.contentId}"></div>
    <a style="display:none;" href="${model.downloadPath}">Download</button>
</body>
</html>`;
