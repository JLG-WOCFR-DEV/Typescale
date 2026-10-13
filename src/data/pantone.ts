// Original sRGB teaching colours. These are not Pantone conversions or ink recipes.
export const STUDY_SWATCHES = [
    { id: 'red', hex: '#B92D42', foreground: '#FFFFFF' },
    { id: 'orange', hex: '#E56A35', foreground: '#12110E' },
    { id: 'yellow', hex: '#E9C847', foreground: '#12110E' },
    { id: 'green', hex: '#28765B', foreground: '#FFFFFF' },
    { id: 'blue', hex: '#3155A4', foreground: '#FFFFFF' },
    { id: 'violet', hex: '#76528C', foreground: '#FFFFFF' },
] as const;

export const PANTONE_SOURCES = {
    origins:
        'https://www.pantone.jp/customer-service/help/?t=How-long-has-Pantone-been-in-business%3F',
    paper: 'https://smart.pantone.com/images/PantoneLive/PantoneLIVE_DS_Libs_Static.pdf',
    culture:
        'https://www.pantone.com/articles/color-of-the-year/cerulean-blue-color-devil-wears-prada-meaning',
    partnership: 'https://www.pantone.com/eu/es-es/articles/faq/pantone-connect-adobe-faq',
    illustrator: 'https://helpx.adobe.com/illustrator/kb/pantone-color-books-illustrator.html',
    indesign: 'https://helpx.adobe.com/indesign/kb/pantone-color-books-indesign.html',
    photoshop: 'https://helpx.adobe.com/photoshop/kb/pantone-color-books-photoshop.html',
} as const;

export const PANTONE_TIMELINE = [
    { id: 'origin', source: 'origins' },
    { id: 'desktop', source: 'partnership' },
    { id: 'culture', source: 'culture' },
    { id: 'stale', source: 'partnership' },
    { id: 'withdrawal', source: 'illustrator' },
    { id: 'complete', source: 'indesign' },
] as const;
