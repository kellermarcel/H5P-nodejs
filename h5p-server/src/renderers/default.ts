
//let domain="http://ai2.lernchips.ch"
let domain="https://ai2.lernchips.ch"
export default (model) => `<html>

<head>
  <title>Lernchips</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
<meta charset="UTF-8">
<link rel="icon" href="favicon.ico">




<script> window.H5PIntegration = parent.H5PIntegration || ${JSON.stringify(
    model.integration,
    null,
    2
)}</script>

<script>
 let urlalias=H5PIntegration.editor.nodeVersionId;
 console.log("ID"+urlalias);
</script>



<script src="https://kit.fontawesome.com/a4de3fb97a.js" crossorigin="anonymous"></script>
${model.styles
    .map((style) => `<link rel="stylesheet" href="${style}">`)
    .join('\n    ')}
  <link rel="stylesheet" type="text/css" href="/h5p/core/styles/chipfabrik.css"/>
    <link rel="stylesheet" type="text/css" href="/h5p/core/styles/index.css"/>  
    <link rel="stylesheet" type="text/css" href="/h5p/core/styles/lernchips.css"/>
  <link rel="stylesheet" type="text/css"  href="/h5p/core/styles/custom.css"/>
  <link rel="stylesheet" type="text/css" href="/h5p/core/styles/style.css"/>
  <link rel="stylesheet" type="text/css" href="/h5p/core/styles/common.scss"/>

  <link rel="stylesheet" href="https://www.w3schools.com/w3css/4/w3.css">
    <link rel="stylesheet" href="https://maxcdn.bootstrapcdn.com/bootstrap/3.4.1/css/bootstrap.min.css">
  <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.5.1/jquery.min.js"></script>
  <script src="https://maxcdn.bootstrapcdn.com/bootstrap/3.4.1/js/bootstrap.min.js"></script>

<script>
    function w3_open() {
        document.getElementById("mySidebar").style.display = "block";
    }

    function w3_close() {
    document.getElementById("mySidebar").style.display = "none";
    }
    

</script>
<style> .balken {
    color:#666666; 
    background-color:#eeeeee; 
    height:55px;
    border-bottom: 1px solid #dcddcd; 
    text-decoration:none; 
    width:100%;
    text-align: left;
    text-decoration:none;
 }
    .dropdown-toggle::after {
        color:white;
        border-color:454925;
    }
</style>

${model.scripts
    .map((script) => `<script src="${script}"></script>`)
    .join('\n    ')}
</head>




<!-- Sidebar -->
<!--
<body onload="myUrl()">
-->
<body>

    <header class="top-nav">
        <div class="wr-menu-logo">
            <a href=""><img src="/h5p/core/styles/logo-w.svg" alt=""></a>
        
        
        </div>
    </header>

<div style="margin:30px; text-align:right;">

<form method="post" enctype="multipart/form-data" id="h5p-content-form">
    <div id="post-body-content">
        <div class="h5p-create">
            <div class="h5p-editor"></div>
        </div>
    </div>
    <input type="submit" name="submit" value="Speichern" class="button button-primary button-large" style="background-color:#892920; height: 45px; color:white;">
</form>
</div>


<script>
var ns = H5PEditor;

(function($) {
    H5PEditor.init = function() {
        H5PEditor.$ = H5P.jQuery;
        H5PEditor.basePath = H5PIntegration.editor.libraryUrl;
        H5PEditor.fileIcon = H5PIntegration.editor.fileIcon;
        H5PEditor.ajaxPath = H5PIntegration.editor.ajaxPath;
        H5PEditor.filesPath = H5PIntegration.editor.filesPath;
        H5PEditor.apiVersion = H5PIntegration.editor.apiVersion;
        H5PEditor.contentLanguage = H5PIntegration.editor.language;

        // Semantics describing what copyright information can be stored for media.
        H5PEditor.copyrightSemantics = H5PIntegration.editor.copyrightSemantics;
        H5PEditor.metadataSemantics = H5PIntegration.editor.metadataSemantics;

        // Required styles and scripts for the editor
        H5PEditor.assets = H5PIntegration.editor.assets;

        // Required for assets
        H5PEditor.baseUrl = '';

        if (H5PIntegration.editor.nodeVersionId !== undefined) {
            H5PEditor.contentId = H5PIntegration.editor.nodeVersionId;
        }
     
        var h5peditor;
        var $type = $('input[name="action"]');
        var $upload = $('.h5p-upload');
        var $create = $('.h5p-create').hide();
        var $editor = $('.h5p-editor');
        var $library = $('input[name="library"]');
        var $params = $('input[name="parameters"]');
        var library = $library.val();

        // $type.change(function () {
        //   if ($type.filter(':checked').val() === 'upload') {
        //     $create.hide();
        //     $upload.show();
        //   }
        //   else {
        $upload.hide();
        if (h5peditor === undefined) {
            $.ajax({
                error: function(res) {
                    h5peditor = new ns.Editor(undefined, undefined, $editor[0]);
                    $create.show();
                },
                success: function(res) {
                    h5peditor = new ns.Editor(
                        res.library,
                        JSON.stringify(res.params),
                        $editor[0]
                    );
                    $create.show();
                    // $type.change();
                },
                type: 'GET',
                url: '${model.urlGenerator.parameters()}/' + H5PEditor.contentId + window.location.search
            });
        }
        $create.show();
        //   }
        // });

        if ($type.filter(':checked').val() === 'upload') {
            $type.change();
        } else {
            $type
                .filter('input[value="create"]')
                .attr('checked', true)
                .change();
        }

        $('#h5p-content-form').submit(function(event) {
            if (h5peditor !== undefined) {
                var params = h5peditor.getParams();

                if (params.params !== undefined) {
                    // Validate mandatory main title. Prevent submitting if that's not set.
                    // Deliberately doing it after getParams(), so that any other validation
                    // problems are also revealed
                    // if (!h5peditor.isMainTitleSet()) {

                    // }

                    // Set main library
                    $library.val(h5peditor.getLibrary());

                    // Set params
                    $params.val(JSON.stringify(params));

                    $.ajax({
                        data: JSON.stringify({
                            library: h5peditor.getLibrary(),
                            params
                        }),
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        type: 'POST'
                    }).then((result) => {
                        const parsedResult = JSON.parse(result)

                        if(parsedResult.contentId) {
                             window.location.href = '${domain}/lernchips?id=' + parsedResult.contentId;
//                            window.location.href = '${model.urlGenerator.play()}/' + parsedResult.contentId;
                        }
                    });

                    return event.preventDefault();
                    // TODO - Calculate & set max score
                    // $maxscore.val(h5peditor.getMaxScore(params.params));
                }
            }
        });

        // Title label
        var $title = $('#h5p-content-form #title');
        var $label = $title.prev();
        $title
            .focus(function() {
                $label.addClass('screen-reader-text');
            })
            .blur(function() {
                if ($title.val() === '') {
                    $label.removeClass('screen-reader-text');
                }
            })
            .focus();

        // Delete confirm
        $('.submitdelete').click(function() {
            return confirm(H5PIntegration.editor.deleteMessage);
        });
    };

    H5PEditor.getAjaxUrl = function(action, parameters) {
        var url = H5PIntegration.editor.ajaxPath + action;

        if (parameters !== undefined) {
            for (var property in parameters) {
                if (parameters.hasOwnProperty(property)) {
                    url += '&' + property + '=' + parameters[property];
                }
            }
        }

        url += window.location.search.replace(/\\?/g, '&');
        return url;
    };

    $(document).ready(H5PEditor.init);
})(H5P.jQuery);
</script>

    <footer id="pageFooter" class="page-footer">
        <div class="info-footer">
            <div class="wr-info">
                <div class="footer-nav">
                    <ul>

                        <li><a href="${domain}/user-cond">Nutzungsbedingungen</a></li>
                        <li><a href="${domain}/privacy-policy">Datenschutz</a></li>
                        <li><a href="${domain}/contact-page">Kontakt</a></li>
                        <li><a href="${domain}/prices-page.html">Preise</a></li>
                        <li><a href="${domain}/team">Über </a></li>
                    </ul>
                </div>
                <div class="footer-contact">
                    <ul>
                        <li><span class="foot-ico bg-home"></span>Universitätsstrasse 25</li>
                        <li><span class="foot-ico bg-question"></span>CH - 8006 Zürich</li>
                        <li><span class="foot-ico bg-phone"></span><a href="tel: 032 510-13-18">Tel. 032 510 13 18</a></li>
                        <li><span class="foot-ico bg-email"></span><a href="mailto: info@lernchips.ch">info@lernchips.ch</a></li>
                    </ul>
                </div>
            </div>
            <div class="wr-foot-logo">
                <p><a href="${domain}"><img src="/h5p/core/styles/logo-w.svg" alt=""></a></p>
            </div>
        </div>
        <div class="bottom-footer">Lernchips All rights reserved.</div>
    </footer>
</body>
</html>`;
