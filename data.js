/*
  ДАННИ ЗА ПРИЛОЖЕНИЕТО
  ---------------------
  Източник: файл „ИЗПИСВАНЕ НА УЧАСТНИЦИ ДМВ 2023.docx“ от споделената папка
  на Съвет по туризъм – Пловдив (издание 2023 – използва се като ПРИМЕРНИ данни).

  ВНИМАНИЕ:
  - Координатите (lat, lng) са проверени по адресите на сградите в OpenStreetMap
    (14.12.2026). Изключение: „Георги Божилов – Слона“ (ул. „Княз Церетелев“ 1) –
    сградата не е отбелязана в OpenStreetMap, позицията е определена по адреса.
  - Типът „wine“ / „food“ е сверен с легендата на документа (50 винарски изби,
    17 производители на храна), а при съмнение и с публична информация за участника.
  - „Нов участник“ е отбелязан според надписа „НОВ“ в документа (14 участници).
    Легендата посочва 12 – за №6 и №65 има надпис „НОВ“, но не са оцветени в жълто.

  Как е подредено:
  - LOCATIONS е списък (масив) от локации.
  - Всяка локация има списък participants (участници в нея).
  - type: "wine" = винарска изба, "food" = производител на храна.
  - isNew: true = нов участник през 2023 г.
  - address: адресът на сградата (по OpenStreetMap), показва се в детайла заедно с бутон „Упътване“.
*/

// Малка помощна функция, за да пишем участниците по-кратко
function p(id, name, nameEn, type, isNew = false) {
  return { id, name, nameEn, type, isNew };
}

const FESTIVAL = {
  name: "Дефиле на младото вино",
  edition: "Издание 2023 (примерни данни)",
  dates: "24–26 ноември 2023",
  place: "Старият град, Пловдив",
  hours: "Пт 14–18 ч. · Сб 11–18 ч. · Нд 11–17 ч.",
};

const LOCATIONS = [
  { id: 1, name: "Ресторант-градина „Филипополис“", nameEn: "Philippopolis Restaurant – Garden", lat: 42.14831, lng: 24.75047,
    address: "ул. „Съборна“ 29",
    participants: [
      p(1, "Шато Копса", "Chateau Copsa", "wine"),
      p(2, "ВИ Братя Минкови", "Minkov Brothers Wine Cellar", "wine"),
    ] },
  { id: 2, name: "Ресторант „Граждански клуб“", nameEn: "Grazhdanski Club Restaurant", lat: 42.14809, lng: 24.75170,
    address: "ул. „Стоян Чалъков“ 1",
    participants: [
      p(3, "ВИ Вила Юстина", "Villa Yustina", "wine"),
    ] },
  { id: 3, name: "Галерия „Енчо Пиронков“", nameEn: "Encho Pironkov Gallery", lat: 42.14885, lng: 24.75108,
    address: "ул. „Васил Кънчев“ 1",
    participants: [
      p(4, "ВИ Козя грамада", "Kozya Gramada Winery", "wine"),
      p(5, "Жарава", "Jarava Winery", "wine"),
      p(6, "Винарска къща „Богданица“", "Bogdanitsa Family Wine House", "wine", true),
      p(7, "Обединени ферми", "Obedineni Fermi", "food", true),
    ] },
  { id: 4, name: "Къщата на Филибос Нишанян", nameEn: "The House of Filibos Nishanyan", lat: 42.14892, lng: 24.75156,
    address: "ул. „Омуртаг“ 1",
    participants: [
      p(8, "Леге Артис", "Lege Artis", "wine", true),
      p(9, "Винарна Загрей", "Zagreus Winery", "wine"),
      p(10, "Вила Дарос", "Villa Daros", "wine", true),
    ] },
  { id: 5, name: "Резиденция „Тракарт“", nameEn: "Trakart Residence", lat: 42.14491, lng: 24.75158,
    address: "бул. „Цар Борис III Обединител“ (подлеза)",
    participants: [
      p(11, "ВИ Малката звезда", "Malkata Zvezda Winery", "wine"),
      p(12, "ВИ Ноя", "Noya Winery", "wine"),
      p(13, "Телешко от Сърнегор", "Veal from Srnegor", "food"),
      p(14, "Врачанска теменуга", "Vrachanska Temenuga", "wine"),
    ] },
  { id: 6, name: "Къща „Бирдас“", nameEn: "Birdas House", lat: 42.14881, lng: 24.75174,
    address: "ул. „Съборна“ 45",
    participants: [
      p(15, "Кубера – малиново вино", "Kubera – raspberry wine", "wine"),
      p(16, "ВИ Бендида", "Bendida Winery", "wine"),
      p(17, "Мезета Трухчевата къща", "Appetizers Truhchev's House", "food"),
    ] },
  { id: 7, name: "Аптека „Хипократ“", nameEn: "Pharmacy Museum Hippocrates", lat: 42.14894, lng: 24.75225,
    address: "ул. „Съборна“ 16",
    participants: [
      p(18, "ВИ „Дядо Пламен“", "Winery Dyado Plamen", "wine"),
      p(19, "Енергия от ядки", "Energy from Nuts", "food"),
    ] },
  { id: 8, name: "Експозиция „Георги Божилов – Слона“", nameEn: "Exposition Georgi Bozhilov – The Elephant", lat: 42.14860, lng: 24.75235,
    address: "ул. „Княз Церетелев“ 1",
    participants: [
      p(20, "Капатово", "Kapatovo Family Estate", "wine", true),
      p(21, "Семейна винарна Братанов", "Bratanov Family Winery & Vineyards", "wine"),
      p(22, "Фермерска мандра с. Строево", "Dairy Farm Stroevo", "food"),
    ] },
  { id: 9, name: "Галерия „Златю Бояджиев“", nameEn: "Exhibition of Zlatyu Boyadzhiev", lat: 42.14917, lng: 24.75261,
    address: "ул. „Съборна“ 18",
    participants: [
      p(23, "Изба Ново село", "Novo Selo Winery", "wine"),
      p(24, "Винарна Орбелия", "Orbelia Winery", "wine"),
      p(25, "Елис Сюприйм Тейст", "Elly's Supreme Taste", "food"),
    ] },
  { id: 10, name: "Андромеда арт", nameEn: "Andromeda Art", lat: 42.15007, lng: 24.75267,
    address: "ул. „Д-р Стоян Чомаков“",
    participants: [
      p(26, "ВИ „Вила Винифера“", "Wine Cellar Villa Vinifera", "wine"),
    ] },
  { id: 11, name: "Етнографски музей", nameEn: "Ethnographic Museum", lat: 42.14999, lng: 24.75321,
    address: "ул. „Д-р Стоян Чомаков“ 2",
    participants: [
      p(27, "ВИ Логодаж", "Logodaj Winery", "wine"),
      p(28, "ВИ Двор 1", "Dvor 1 Winery", "wine"),
      p(29, "Вила Басареа", "Villa Bassarea", "wine"),
      p(30, "Райя кетъринг", "Raya Catering", "food"),
      p(31, "ВИ Вила Овчарово", "Villa Ovcharovo", "wine", true),
    ] },
  { id: 12, name: "Балабанова къща", nameEn: "The Balabanov House", lat: 42.15000, lng: 24.75179,
    address: "ул. „Константин Стоилов“ 57",
    participants: [
      p(32, "Заара Естейт", "Zaara Estate", "wine"),
      p(33, "ДеВина – лозя и вино", "DeVina – wine and vineyards", "wine"),
      p(34, "ВИ Камея", "Kamea Winery", "wine"),
      p(35, "Делишу", "Delishu", "food"),
    ] },
  { id: 13, name: "Къща „Георгиади“", nameEn: "Georgiadi's House", lat: 42.14980, lng: 24.75340,
    address: "ул. „Цанко Лавренов“ 1",
    participants: [
      p(36, "ВИ Джинвира", "Dzhinvira Winery", "wine"),
      p(37, "ВИ Ямантиеви – Ивайловград", "Yamantievs Winery Ivailovgrad", "wine"),
      p(38, "Лозеница Естейт", "Lozenitsa Estate", "wine"),
      p(39, "Месарница Абърдийн", "Aberdeen Butchery", "food"),
    ] },
  { id: 14, name: "Къща „Недкович“", nameEn: "Nedkovich's House", lat: 42.14982, lng: 24.75369,
    address: "ул. „Цанко Лавренов“ 3",
    participants: [
      p(40, "Росалеа", "Rosalea", "wine"),
      p(41, "ВИ Конопане", "Konopane Winery", "wine"),
      p(42, "Златното зрънце", "Zlatnoto Zrance", "food"),
    ] },
  { id: 15, name: "Къща „Иван Черноземски“", nameEn: "Ivan Chernozemski House", lat: 42.14984, lng: 24.75402,
    address: "ул. „Цанко Лавренов“ 5",
    participants: [
      p(43, "Винарна Димитрови", "Dimitrovi Winery", "wine"),
      p(44, "Винарна Тополово", "Topolovo Winery", "wine"),
      p(45, "Витус Маринови", "Vitus Marinovi", "wine"),
      p(46, "Винарна Виа Антика", "Via Antica Wines", "wine"),
      p(47, "Либера Естейт", "Libera Estate", "wine"),
      p(48, "Чародейци-07 – продукти от земна ябълка", "Charodeizi-07 – topinambur", "food"),
    ] },
  { id: 16, name: "Къща на Георги Данчов – Зографина", nameEn: "House of Georgi Danchov – Zografina", lat: 42.14913, lng: 24.75364,
    address: "ул. „Архитект Христо Пеев“ 2",
    participants: [
      p(49, "ВИ Ничев", "Nitchev Winery", "wine"),
      p(50, "ВИ Златен Рожен", "Zlaten Rozhen Wine Cellar", "wine"),
      p(51, "One Vin", "One Vin", "wine"),
      p(52, "ВИ Рупел", "Rupel Winery", "wine"),
      p(53, "Ла Поркета", "La Porchetta", "food"),
    ] },
  { id: 17, name: "Ресторант „Алафрангите“", nameEn: "Restaurant Alafrangite", lat: 42.14895, lng: 24.75343,
    address: "ул. „Кирил Нектариев“",
    participants: [
      p(54, "Винарна Косев", "Kosev Winery", "wine", true),
      p(55, "Добротица", "Dobrotitsa", "food", true),
      p(56, "ВИ Върбовка", "Varbovka Winery", "wine", true),
      p(57, "ВИ Страждата", "Strajdata Winery", "wine"),
      p(58, "Рокс Уайнъри", "Roxs Winery", "wine"),
      p(59, "Ресторант Алафрангите", "Restaurant Alafrangite", "food"),
      p(60, "ВИ Вила Мелник", "Wine Cellar Villa Melnik", "wine"),
    ] },
  { id: 18, name: "Къща „Верен Стамболян“", nameEn: "The House of Veren Stambolyan", lat: 42.14885, lng: 24.75320,
    address: "ул. „Кирил Нектариев“",
    participants: [
      p(61, "ВИ Дивинекс", "Divinex Winery", "wine", true),
      p(62, "Бутикова винарна Беренис", "Berenice Boutique Winery", "wine", true),
      p(63, "Томато кетъринг", "Tomatto Catering", "food", true),
    ] },
  { id: 19, name: "Хотел „Бел Вил“", nameEn: "Hotel Belle Ville", lat: 42.14839, lng: 24.75414,
    address: "ул. „Петко Р. Славейков“ 24",
    participants: [
      p(64, "ВИ Царина", "Tsarina Wine", "wine"),
      p(65, "ВИ Живанкин", "Jivankin Wine", "wine", true),
      p(66, "ЧокобериА", "ChocoberryA", "food", true),
      p(67, "Селски мезета – Бояджиев", "Boyadzhiev Farm", "food"),
    ] },
];
