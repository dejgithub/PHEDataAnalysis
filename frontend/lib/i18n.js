/**
 * i18n.js - bilingual dictionary (English / Afaan Oromo).
 * Language switching happens client-side without a page refresh.
 */

export const LANGUAGES = { en: 'English', om: 'Afaan Oromo' };

export const translations = {
  en: {
    appName: 'PHE Data Analysis',
    appOrg: 'PHE Ethiopia Consortium',
    nav: { dashboard: 'Dashboard', upload: 'Data Upload', data: 'Data Table', ocat: 'OCAT Scores', summary: 'Summary', reports: 'Reports', users: 'User Management', logout: 'Logout' },
    login: { title: 'Sign in', email: 'Email', password: 'Password', submit: 'Sign in', error: 'Login failed' },
    dashboard: {
      title: 'Dashboard', totalAssessments: 'Total Assessments', averageOcat: 'Average OCAT Score', highest: 'Highest Score', lowest: 'Lowest Score',
      regionComparison: 'Region Comparison', zoneComparison: 'Zone Comparison', woredaComparison: 'Woreda Comparison',
      trend: 'Score Trend Over Time', distribution: 'Score Distribution', genderSplit: 'Members by Gender',
      categoryRadar: 'OCAT Category Profile', categoryBars: 'Category Averages by Region', cboRanking: 'CBO Ranking (top 15)',
      outOf100: '/ 100', assessments: 'assessments',
    },
    filters: { region: 'Region', zone: 'Zone', woreda: 'Woreda', kebele: 'Kebele', cbo: 'CBO', dateFrom: 'From', dateTo: 'To', apply: 'Apply', reset: 'Reset', all: 'All' },
    upload: { title: 'Excel Data Upload', drop: 'Drag & drop your .xlsx file here, or click to browse', browse: 'Browse file', preview: 'Preview & Validate', confirm: 'Import Data', language: 'Detected sheet language', rows: 'Rows', valid: 'Valid', invalid: 'Invalid', errors: 'Validation errors', history: 'Upload History', importing: 'Importing...', noFile: 'No file selected', rejected: 'File rejected' },
    data: { title: 'Assessment Data', search: 'Search...', exportSelected: 'Export Selected', deleteSelected: 'Delete Selected', records: 'records', edit: 'Edit', save: 'Save', cancel: 'Cancel', delete: 'Delete', confirmDelete: 'Delete this record?' },
    ocat: { title: 'OCAT Scores by CBO', rank: 'Rank', cbo: 'CBO Name', governance: 'Governance', finance: 'Finance & Assets', business: 'Coop Business', forest: 'Forest Mgmt', women: "Women's Empowerment", total: 'Total /100', average: 'Avg /20', priority: 'Priority areas' },
    summary: { title: 'Question Summary', question: 'Question', n: 'N', sum: 'SUM', avg: 'AVERAGE', categoryAggregate: 'Category Aggregate', priorityLevel: 'Priority/Level' },
    reports: { title: 'Reports & Exports', excel: 'Export Excel Workbook', pdf: 'Download PDF Report', print: 'Printable View', filtersNote: 'Current filters apply to all exports.' },
    users: { title: 'User Management', name: 'Name', email: 'Email', role: 'Role', active: 'Active', actions: 'Actions', add: 'Add User', password: 'Password' },
    roles: { ADMIN: 'Admin', DATA_MANAGER: 'Data Manager', VIEWER: 'Viewer' },
    common: { loading: 'Loading...', noData: 'No data available', darkMode: 'Dark mode', lightMode: 'Light mode', language: 'Language', error: 'Something went wrong', saved: 'Saved', recalc: 'Recalculate' },
  },
  om: {
    appName: 'Hermanno Daataa PHE',
    appOrg: 'Waldaa PHE Itoophiyaa',
    nav: { dashboard: 'Daashboordii', upload: 'Olkaa\'insa Daataa', data: 'Gabatee Daataa', ocat: 'Qabeenya OCAT', summary: 'Cuunfaa', reports: 'Gabaasota', users: 'Bulchinsa Fayyadamaa', logout: 'Ba\'uu' },
    login: { title: 'Seenuu', email: 'Imeelii', password: 'Jecha icciitii', submit: 'Seeni', error: 'Seenuun hin milkoofne' },
    dashboard: {
      title: 'Daashboordii', totalAssessments: 'Qormaata Waliigalaa', averageOcat: 'Giddugaleessa Qabeenya OCAT', highest: 'Qabeenya Olkaawwaa', lowest: 'Qabeenya Gadii',
      regionComparison: 'Walbira Qabnaa Naannoo', zoneComparison: 'Walbira Qabnaa Godina', woredaComparison: 'Walbira Qabnaa Aanaa',
      trend: 'Haala Jijjirama Yeroo', distribution: 'Raabsa Qabeenyaaf', genderSplit: 'Miseensota Saalqunnamtiiin',
      categoryRadar: 'Ilaalcha Ramaddii OCAT', categoryBars: 'Giddugaleessa Ramaddaa Biyya Naannootiin', cboRanking: 'Tartiiba Waldaa (15 ol)',
      outOf100: '/ 100', assessments: 'qormaata',
    },
    filters: { region: 'Naannoo', zone: 'Godina', woreda: 'Aanaa', kebele: 'Ganda', cbo: 'Waldaa', dateFrom: 'Gara\'a', dateTo: 'Hangam', apply: 'Raawwadhu', reset: 'Haqi', all: 'Hunda' },
    upload: { title: 'Olkaa\'insa Faayilii Excel', drop: 'Faayilii .xlsx asitti harkisi, ykn cuqaasuun filadhu', browse: 'Faayilii filadhu', preview: 'Dursee Ilaalaa fi Mirkaneessi', confirm: 'Daataa Galchi', language: 'Afaan waraabbame', rows: 'Tarreewwan', valid: 'Sirrii', invalid: 'Dogoggora', errors: 'Dogoggora mirkaneessaa', history: 'Seenaa Olkaa\'insaa', importing: 'Galchaa jira...', noFile: 'Faayiliin hin filatamne', rejected: 'Faayiliin diddame' },
    data: { title: 'Daataa Qormaataa', search: 'Barbaadi...', exportSelected: 'Filattoota Galchi', deleteSelected: 'Filattoota Haqi', records: 'galmee', edit: 'Gulaali', save: 'Olkaa\'i', cancel: 'Dhiisi', delete: 'Haqi', confirmDelete: 'Galmee kana haquu barbaaddaa?' },
    ocat: { title: 'Qabeenya OCAT Waldaatiin', rank: 'Tartiiba', cbo: 'Maqaa Waldaa', governance: 'Gaggeessummaa', finance: 'Maallaqaa fi Qabeenya', business: 'Hojii Daldalaa', forest: 'Kunuunsa Bosonaa', women: 'Dubartoota Gahoomsuu', total: 'Waliigalaa /100', average: 'Giddugaleessa /20', priority: 'Wantoota durfaman' },
    summary: { title: 'Cuunfaa Gaaffilee', question: 'Gaaffii', n: 'N', sum: 'SUM', avg: 'AVERAGE', categoryAggregate: 'Walitti Qabama Ramaddaa', priorityLevel: 'Sadarkaa Durfannaa' },
    reports: { title: 'Gabaasa fi Galchuu', excel: 'Faayilii Excel Galchi', pdf: 'Gabaasa PDF Buufadhu', print: 'Fuul-dheebuu Maxxansa', filtersNote: 'Filannoon ammaa gabaasa hundatti hojjeta.' },
    users: { title: 'Bulchinsa Fayyadamtootaa', name: 'Maqaa', email: 'Imeelii', role: 'Gahee', active: 'Sochii qabu', actions: 'Hojii', add: 'Fayyadamaa Dabalii', password: 'Jecha icciitii' },
    roles: { ADMIN: 'Bulchaa', DATA_MANAGER: 'Bulchaa Daataa', VIEWER: 'Ilmaataa' },
    common: { loading: 'Fe\'aa jira...', noData: 'Daataan hin jiru', darkMode: 'Dhoksina ifa', lightMode: 'Ifa banaa', language: 'Afaan', error: 'Dogoggorri uumameera', saved: 'Olkaa\'ameera', recalc: 'Irraa herregi' },
  },
};
