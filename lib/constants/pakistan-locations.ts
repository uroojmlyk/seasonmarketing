// FILE PATH: lib/constants/pakistan-locations.ts   (NEW)
//
// Pakistan: Province > District > City / Tehsil (sign up form ke dropdowns ke liye).
// Province values wahi hain jo lib/auth/role-fields.ts PROVINCES me hain (database me yehi save hota hai).
// Har list dikhate waqt A to Z sort hoti hai (sortedDistricts / citiesOf).
// Koi city list me na ho to form me "Other" se khud likh sakte hain.

export type ProvinceValue =
  | "punjab"
  | "sindh"
  | "khyber_pakhtunkhwa"
  | "balochistan"
  | "islamabad_capital_territory"
  | "gilgit_baltistan"
  | "azad_kashmir";

/** district -> cities / tehsils (pehla naam district headquarter) */
export const DISTRICTS: Record<ProvinceValue, Record<string, string[]>> = {
  punjab: {
    Attock: ["Attock", "Fateh Jang", "Hasan Abdal", "Hazro", "Jand", "Pindi Gheb"],
    Bahawalnagar: ["Bahawalnagar", "Chishtian", "Fort Abbas", "Haroonabad", "Minchinabad"],
    Bahawalpur: ["Bahawalpur", "Ahmadpur East", "Hasilpur", "Khairpur Tamewali", "Yazman"],
    Bhakkar: ["Bhakkar", "Darya Khan", "Kaloorkot", "Mankera"],
    Chakwal: ["Chakwal", "Choa Saidan Shah", "Kallar Kahar"],
    Chiniot: ["Chiniot", "Bhowana", "Lalian"],
    "Dera Ghazi Khan": ["Dera Ghazi Khan", "Kot Chutta"],
    Faisalabad: ["Faisalabad", "Chak Jhumra", "Jaranwala", "Samundri", "Tandlianwala"],
    Gujranwala: ["Gujranwala", "Kamoke", "Nowshera Virkan"],
    Gujrat: ["Gujrat", "Jalalpur Jattan", "Kharian", "Kunjah", "Sarai Alamgir"],
    Hafizabad: ["Hafizabad", "Pindi Bhattian"],
    Jhang: ["Jhang", "Ahmadpur Sial", "Athara Hazari", "Shorkot"],
    Jhelum: ["Jhelum", "Dina", "Pind Dadan Khan", "Sohawa"],
    Kasur: ["Kasur", "Chunian", "Kot Radha Kishan", "Pattoki"],
    Khanewal: ["Khanewal", "Jahanian", "Kabirwala", "Mian Channu"],
    Khushab: ["Khushab", "Jauharabad", "Naushera", "Quaidabad"],
    "Kot Addu": ["Kot Addu", "Chowk Sarwar Shaheed"],
    Lahore: ["Lahore", "Raiwind"],
    Layyah: ["Layyah", "Chaubara", "Karor Lal Esan"],
    Lodhran: ["Lodhran", "Dunyapur", "Kahror Pacca"],
    "Mandi Bahauddin": ["Mandi Bahauddin", "Malakwal", "Phalia"],
    Mianwali: ["Mianwali", "Isa Khel", "Piplan"],
    Multan: ["Multan", "Jalalpur Pirwala", "Shujabad"],
    Murree: ["Murree", "Kotli Sattian"],
    Muzaffargarh: ["Muzaffargarh", "Alipur", "Jatoi"],
    "Nankana Sahib": ["Nankana Sahib", "Sangla Hill", "Shahkot"],
    Narowal: ["Narowal", "Shakargarh", "Zafarwal"],
    Okara: ["Okara", "Depalpur", "Renala Khurd"],
    Pakpattan: ["Pakpattan", "Arifwala"],
    "Rahim Yar Khan": ["Rahim Yar Khan", "Khanpur", "Liaquatpur", "Sadiqabad"],
    Rajanpur: ["Rajanpur", "Jampur", "Rojhan"],
    Rawalpindi: ["Rawalpindi", "Gujar Khan", "Kahuta", "Kallar Syedan", "Taxila"],
    Sahiwal: ["Sahiwal", "Chichawatni"],
    Sargodha: ["Sargodha", "Bhalwal", "Bhera", "Kot Momin", "Shahpur", "Sillanwali"],
    Sheikhupura: ["Sheikhupura", "Ferozewala", "Muridke", "Safdarabad", "Sharaqpur"],
    Sialkot: ["Sialkot", "Daska", "Pasrur", "Sambrial"],
    Talagang: ["Talagang", "Lawa"],
    Taunsa: ["Taunsa", "Vehowa"],
    "Toba Tek Singh": ["Toba Tek Singh", "Gojra", "Kamalia", "Pir Mahal"],
    Vehari: ["Vehari", "Burewala", "Mailsi"],
    Wazirabad: ["Wazirabad", "Alipur Chatha"],
  },
  sindh: {
    Badin: ["Badin", "Golarchi", "Matli", "Talhar", "Tando Bago"],
    Dadu: ["Dadu", "Johi", "Khairpur Nathan Shah", "Mehar"],
    Ghotki: ["Ghotki", "Daharki", "Khangarh", "Mirpur Mathelo", "Ubauro"],
    Hyderabad: ["Hyderabad", "Latifabad", "Qasimabad"],
    Jacobabad: ["Jacobabad", "Garhi Khairo", "Thul"],
    Jamshoro: ["Jamshoro", "Kotri", "Manjhand", "Sehwan"],
    "Karachi Central": ["Karachi", "Gulberg", "Liaquatabad", "Nazimabad", "New Karachi", "North Nazimabad"],
    "Karachi East": ["Karachi", "Ferozabad", "Gulistan-e-Jauhar", "Gulshan-e-Iqbal", "Jamshed Town"],
    "Karachi South": ["Karachi", "Clifton", "Defence", "Garden", "Lyari", "Saddar"],
    "Karachi West": ["Karachi", "Manghopir", "Mominabad", "Orangi"],
    Kashmore: ["Kashmore", "Kandhkot", "Tangwani"],
    Keamari: ["Karachi", "Baldia", "Keamari", "Maripur", "SITE"],
    Khairpur: ["Khairpur", "Faiz Ganj", "Gambat", "Kingri", "Kot Diji", "Nara", "Sobho Dero", "Thari Mirwah"],
    Korangi: ["Karachi", "Korangi", "Landhi", "Model Colony", "Shah Faisal"],
    Larkana: ["Larkana", "Bakrani", "Dokri", "Ratodero"],
    Malir: ["Karachi", "Bin Qasim", "Gadap", "Ibrahim Hyderi", "Malir"],
    Matiari: ["Matiari", "Hala", "Saeedabad"],
    "Mirpur Khas": ["Mirpur Khas", "Digri", "Jhuddo", "Kot Ghulam Muhammad", "Sindhri"],
    "Naushahro Feroze": ["Naushahro Feroze", "Bhiria", "Kandiaro", "Mehrabpur", "Moro"],
    "Qambar Shahdadkot": ["Qambar", "Miro Khan", "Shahdadkot", "Warah"],
    Sanghar: ["Sanghar", "Jam Nawaz Ali", "Khipro", "Shahdadpur", "Sinjhoro", "Tando Adam"],
    "Shaheed Benazirabad": ["Nawabshah", "Daur", "Qazi Ahmed", "Sakrand"],
    Shikarpur: ["Shikarpur", "Garhi Yasin", "Khanpur", "Lakhi"],
    Sujawal: ["Sujawal", "Jati", "Kharo Chan", "Mirpur Bathoro", "Shah Bandar"],
    Sukkur: ["Sukkur", "Pano Aqil", "Rohri", "Saleh Pat"],
    "Tando Allahyar": ["Tando Allahyar", "Chamber", "Jhando Mari"],
    "Tando Muhammad Khan": ["Tando Muhammad Khan", "Bulri Shah Karim", "Tando Ghulam Hyder"],
    Tharparkar: ["Mithi", "Chachro", "Diplo", "Islamkot", "Nagarparkar"],
    Thatta: ["Thatta", "Ghorabari", "Keti Bandar", "Mirpur Sakro"],
    Umerkot: ["Umerkot", "Kunri", "Pithoro", "Samaro"],
  },
  khyber_pakhtunkhwa: {
    Abbottabad: ["Abbottabad", "Havelian", "Lora"],
    Bajaur: ["Khar", "Nawagai", "Salarzai"],
    Bannu: ["Bannu", "Domel"],
    Battagram: ["Battagram", "Allai"],
    Buner: ["Daggar", "Chagharzai", "Gagra"],
    Charsadda: ["Charsadda", "Shabqadar", "Tangi"],
    "Chitral Lower": ["Chitral", "Drosh"],
    "Chitral Upper": ["Booni", "Mastuj"],
    "Dera Ismail Khan": ["Dera Ismail Khan", "Daraban", "Kulachi", "Paharpur"],
    Hangu: ["Hangu", "Thall"],
    Haripur: ["Haripur", "Ghazi", "Khanpur"],
    Karak: ["Karak", "Banda Daud Shah", "Takht-e-Nasrati"],
    Khyber: ["Bara", "Jamrud", "Landi Kotal"],
    Kohat: ["Kohat", "Lachi"],
    "Kohistan Lower": ["Pattan"],
    "Kohistan Upper": ["Dassu"],
    "Kolai Palas": ["Palas"],
    Kurram: ["Parachinar", "Sadda"],
    "Lakki Marwat": ["Lakki Marwat", "Naurang"],
    "Lower Dir": ["Timergara", "Chakdara", "Samarbagh"],
    Malakand: ["Batkhela", "Dargai", "Sakhakot"],
    Mansehra: ["Mansehra", "Balakot", "Oghi"],
    Mardan: ["Mardan", "Katlang", "Takht Bhai"],
    Mohmand: ["Ghalanai"],
    "North Waziristan": ["Miranshah", "Mir Ali"],
    Nowshera: ["Nowshera", "Jehangira", "Pabbi", "Risalpur"],
    Orakzai: ["Kalaya"],
    Peshawar: ["Peshawar", "Hayatabad"],
    Shangla: ["Alpuri", "Besham", "Puran"],
    "South Waziristan Lower": ["Wana"],
    "South Waziristan Upper": ["Makeen"],
    Swabi: ["Swabi", "Lahor", "Razar", "Topi"],
    Swat: ["Mingora", "Bahrain", "Barikot", "Kabal", "Khwazakhela", "Matta"],
    Tank: ["Tank"],
    Torghar: ["Judba"],
    "Upper Dir": ["Dir", "Wari"],
  },
  balochistan: {
    Awaran: ["Awaran", "Jhal Jhao"],
    Barkhan: ["Barkhan"],
    Chagai: ["Dalbandin", "Nokkundi", "Taftan"],
    Chaman: ["Chaman"],
    "Dera Bugti": ["Dera Bugti", "Sui"],
    Duki: ["Duki"],
    Gwadar: ["Gwadar", "Jiwani", "Ormara", "Pasni"],
    Harnai: ["Harnai"],
    Hub: ["Hub", "Sonmiani"],
    Jafarabad: ["Dera Allah Yar", "Jhatpat"],
    "Jhal Magsi": ["Gandava", "Jhal Magsi"],
    Kachhi: ["Dhadar", "Bhag", "Mach"],
    Kalat: ["Kalat", "Mangochar"],
    Kech: ["Turbat", "Buleda", "Tump"],
    Kharan: ["Kharan"],
    Khuzdar: ["Khuzdar", "Nal", "Wadh", "Zehri"],
    "Killa Abdullah": ["Killa Abdullah", "Gulistan"],
    "Killa Saifullah": ["Killa Saifullah"],
    Kohlu: ["Kohlu"],
    Lasbela: ["Uthal", "Bela"],
    Loralai: ["Loralai"],
    Mastung: ["Mastung"],
    Musakhel: ["Musakhel"],
    Nasirabad: ["Dera Murad Jamali", "Tamboo"],
    Nushki: ["Nushki"],
    Panjgur: ["Panjgur"],
    Pishin: ["Pishin", "Huramzai"],
    Quetta: ["Quetta"],
    Sherani: ["Sherani"],
    Sibi: ["Sibi"],
    Sohbatpur: ["Sohbatpur"],
    Surab: ["Surab"],
    "Usta Muhammad": ["Usta Muhammad"],
    Washuk: ["Washuk"],
    Zhob: ["Zhob"],
    Ziarat: ["Ziarat"],
  },
  islamabad_capital_territory: {
    Islamabad: ["Islamabad"],
  },
  gilgit_baltistan: {
    Astore: ["Astore"],
    Darel: ["Darel"],
    Diamer: ["Chilas"],
    Ghanche: ["Khaplu"],
    Ghizer: ["Gahkuch"],
    Gilgit: ["Gilgit"],
    "Gupis Yasin": ["Gupis", "Yasin"],
    Hunza: ["Aliabad", "Karimabad"],
    Kharmang: ["Kharmang"],
    Nagar: ["Nagar"],
    Roundu: ["Roundu"],
    Shigar: ["Shigar"],
    Skardu: ["Skardu"],
    Tangir: ["Tangir"],
  },
  azad_kashmir: {
    Bagh: ["Bagh"],
    Bhimber: ["Bhimber", "Barnala", "Samahni"],
    "Hattian Bala": ["Hattian Bala"],
    Haveli: ["Forward Kahuta"],
    Kotli: ["Kotli", "Fatehpur Thakiala", "Sehnsa"],
    Mirpur: ["Mirpur", "Dadyal"],
    Muzaffarabad: ["Muzaffarabad"],
    Neelum: ["Athmuqam"],
    Poonch: ["Rawalakot", "Abbaspur", "Hajira"],
    Sudhnoti: ["Pallandri"],
  },
};

const az = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });

export function isProvinceValue(v: string): v is ProvinceValue {
  return Object.prototype.hasOwnProperty.call(DISTRICTS, v);
}

/** Province ke districts A to Z */
export function districtsOf(province: string): string[] {
  if (!isProvinceValue(province)) return [];
  return Object.keys(DISTRICTS[province]).sort(az);
}

/** District ki cities A to Z (dobara naam nahi) */
export function citiesOf(province: string, district: string): string[] {
  if (!isProvinceValue(province)) return [];
  return Array.from(new Set(DISTRICTS[province][district] ?? [])).sort(az);
}

/** Poore Pakistan ki cities A to Z (interests me "cities" ke liye) */
export const ALL_CITIES: string[] = Array.from(
  new Set(
    Object.values(DISTRICTS)
      .flatMap((d) => Object.values(d).flat())
      .filter((c) => !["Defence", "Garden", "SITE", "Model Colony", "Ferozabad", "Jamshed Town", "Gulberg", "Saddar", "Clifton", "Lyari"].includes(c))
  )
).sort(az);

/** CNIC ka pehla hindsa province batata hai (NADRA) */
export function provinceFromCnic(cnic: string): ProvinceValue | "" {
  const d = cnic.replace(/\D/g, "")[0];
  switch (d) {
    case "1":
    case "2":
      return "khyber_pakhtunkhwa";
    case "3":
      return "punjab";
    case "4":
      return "sindh";
    case "5":
      return "balochistan";
    case "6":
      return "islamabad_capital_territory";
    case "7":
      return "gilgit_baltistan";
    default:
      return "";
  }
}