document.addEventListener("DOMContentLoaded", () => {
    /* ======================================================================
       1. CURATED ISLAMIC ARCHITECTURE ARCHIVE (110+ VERIFIED PHOTOGRAPHS · 21 COUNTRIES)
       ====================================================================== */
    const wiki = (filename, w = 1000) =>
        `https://commons.wikimedia.org/wiki/Special:FilePath/${filename}?width=${w}`;

    // Auto-heals any broken image URL by querying Wikimedia Commons Search API for that exact mosque
    const healedUrlCache = new Map();
    async function healBrokenImage(imgEl, photo) {
        if (imgEl.dataset.healedAttempted) {
            imgEl.src = FALLBACK_IMG;
            return;
        }
        imgEl.dataset.healedAttempted = "1";
        const cacheKey = `${photo.title}|${photo.city}`;
        if (healedUrlCache.has(cacheKey)) {
            const cached = healedUrlCache.get(cacheKey);
            imgEl.src = cached || FALLBACK_IMG;
            return;
        }
        try {
            const q = `${photo.title} ${photo.city} mosque`.replace(/[()]/g, "");
            const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=1000&format=json&origin=*`;
            const res = await fetch(apiUrl);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
            const valid = pages.find((pg) => {
                const info = pg.imageinfo?.[0];
                return info && (info.mime === "image/jpeg" || info.mime === "image/png");
            });
            const foundUrl = valid?.imageinfo?.[0]?.thumburl || valid?.imageinfo?.[0]?.url;
            if (foundUrl) {
                healedUrlCache.set(cacheKey, foundUrl);
                photo.url = foundUrl;
                imgEl.src = foundUrl;
                return;
            }
        } catch { /* fall through */ }
        healedUrlCache.set(cacheKey, null);
        imgEl.src = FALLBACK_IMG;
    }

    const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%2310241e'/%3E%3Cpath d='M340 410V290c0-42 25-70 60-85 35 15 60 43 60 85v120' fill='none' stroke='%23dfb76c' stroke-width='4'/%3E%3C/svg%3E";

    const COUNTRY_META = {
        "Bangladesh": {
            desc: "Sultanate terracotta mosques of Bagerhat, Naogaon, Rajshahi, Sonargaon, and Munshiganj alongside Mughal sanctuaries in Old Dhaka, Barishal, Tangail, and Chattogram.",
            cover: wiki("%E0%A6%B7%E0%A6%BE%E0%A6%9F_%E0%A6%97%E0%A6%AE%E0%A7%8D%E0%A6%AC%E0%A7%81%E0%A6%9C_%E0%A6%AE%E0%A6%B8%E0%A6%9C%E0%A6%BF%E0%A6%A6_(_sixty_dome_mosque).jpg", 900)
        },
        "Saudi Arabia": {
            desc: "The Two Holy Sanctuaries of Makkah and Madinah, the first mosque of Quba, and historic prayer halls of the Hijaz.",
            cover: "https://images.pexels.com/photos/5004002/pexels-photo-5004002.jpeg?auto=compress&cs=tinysrgb&w=900"
        },
        "Palestine": {
            desc: "The noble limestone sanctuary of Al-Aqsa and the golden Dome of the Rock in historic Al-Quds.",
            cover: wiki("Dome_of_the_Rock_(1).jpg", 900)
        },
        "Turkey": {
            desc: "Imperial Ottoman domes by Mimar Sinan, Hagia Sophia's soaring vault, Bosphorus stone facades, and Edirne's Selimiye.",
            cover: wiki("S%C3%BCleymaniye_Mosque.jpg", 900)
        },
        "Pakistan": {
            desc: "Red-sandstone Mughal grandeur in Lahore, blue Sindhi domes of Thatta, Peshawar's Mahabat Khan, Karachi's single-dome Tooba, and Islamabad's Faisal Mosque.",
            cover: wiki("Badshahi_Mosque_Ambiance.jpg", 900)
        },
        "India": {
            desc: "Mughal red sandstone and white marble masterpieces spanning Delhi, Bhopal, Hyderabad, Fatehpur Sikri, Ahmedabad, Gulbarga, and Srinagar.",
            cover: wiki("Jama_Masjid,_Delhi.jpg", 900)
        },
        "Malaysia": {
            desc: "Rose granite of Putrajaya, golden domes of Kuala Kangsar, historic Masjid Jamek, Alor Setar's Zahir Mosque, and the floating sanctuary of Melaka.",
            cover: wiki("Ubudiah_Mosque,_circa_2023.jpg", 900)
        },
        "Morocco": {
            desc: "Atlantic stone minarets of Casablanca, Almohad towers in Marrakech and Rabat, Fez's ancient Al-Qarawiyyin, and mountain heritage in Tinmal.",
            cover: wiki("Hassan_II_Mosque_Plaza.jpg", 900)
        },
        "Uzbekistan": {
            desc: "Glazed turquoise Silk Road madrasas, carved elm columns of Khiva, and Timurid domes across Samarkand and Bukhara.",
            cover: wiki("Registan_square_Samarkand.jpg", 900)
        },
        "Egypt": {
            desc: "Fatimid Al-Azhar, Mamluk Sultan Hassan, Abbasid Ibn Tulun, and the Alabaster domes crowning Cairo's historic citadel.",
            cover: wiki("Al_Sultan_Hassan_Mosque.jpg", 900)
        },
        "UAE": {
            desc: "Pure Macedonian marble in Abu Dhabi, Sharjah's lagoon domes, Fatimid-revival Dubai, and the 15th-century earthen Al Bidya Mosque in Fujairah.",
            cover: wiki("Sheikh_Zayed_Grand_Mosque_@_Abu_Dhabi_(15856602738).jpg", 900)
        },
        "Indonesia": {
            desc: "Javanese tiered timber roofs in Demak and Kudus, Solo's marble sanctuary, Banda Aceh's Baiturrahman, and Jakarta's vast Istiqlal.",
            cover: wiki("Baiturrahman_Mosque.jpg", 900)
        },
        "Oman": {
            desc: "Carved sandstone arches in Muscat, Muttrah's dawn harbor domes, and the tranquil Sultan Qaboos sanctuary of Nizwa.",
            cover: wiki("Sultan_Qaboos_Grand_Mosque_(1).jpg", 900)
        },
        "Brunei": {
            desc: "Pure golden lagoon domes, Andalusian-inspired courtyards, and serene marble pavilions in Bandar Seri Begawan.",
            cover: wiki("Sultan_Omar_Ali_Saifuddien_Mosque_(17971529663).jpg", 900)
        },
        "Bosnia & Herzegovina": {
            desc: "Ottoman-Balkan stone domes in Sarajevo's old bazaar, riverside minarets in Mostar, and historic Travnik.",
            cover: wiki("Gazi_Husrev-beg%27s_Mosque_01.jpg", 900)
        },
        "Jordan": {
            desc: "Amman's cobalt mosaic dome, checkerboard stone masonry of Abu Darwish, and the downtown Al-Husseini Mosque.",
            cover: wiki("King_Abdullah_I_Mosque,_Amman.jpg", 900)
        },
        "Tunisia": {
            desc: "North Africa's foundational Great Mosque of Kairouan and the luminous stone galleries of Al-Zaytuna in Tunis.",
            cover: wiki("Great_Mosque_of_Kairouan_Panorama_-_Grande_Mosqu%C3%A9e_de_Kairouan_Panorama.jpg", 900)
        },
        "Spain": {
            desc: "Umayyad striped horseshoe arches of Córdoba and the carved stucco courtyards of Nasrid Granada.",
            cover: wiki("Mosque_of_Cordoba.jpg", 900)
        },
        "Qatar": {
            desc: "Ninety sandstone domes of Doha's State Grand Mosque and contemporary calligraphy-wrapped minarets at Education City.",
            cover: wiki("Doha_Imam_Muhammad_ibn_Abd_al-Wahhab_Mosque_Exterior_8.jpg", 900)
        },
        "Singapore": {
            desc: "Kampong Glam's golden-domed Sultan Mosque and the intricate Arabesque detailing of Abdul Gafoor Mosque.",
            cover: wiki("The_Sultan_Mosque,_Singapore_(2887233254).jpg", 900)
        },
        "Syria": {
            desc: "Umayyad courtyard mosaics in Damascus, historic Aleppo, and the Ottoman domes of Homs.",
            cover: wiki("The_Umayyad_Mosque_in_Damascus.jpg", 900)
        },
        "Bahrain": {
            desc: "Al Fateh Grand Mosque's vast fiberglass dome and serene marble halls in Manama.",
            cover: wiki("Al_Fateh_Grand_Mosque.jpg", 900)
        },
        "Kuwait": {
            desc: "Andalusian-inspired golden dome and carved calligraphic ceilings in Kuwait City.",
            cover: wiki("Grand_Mosque_Kuwait_detail.jpg", 900)
        },
        "Algeria": {
            desc: "Moorish-Ottoman stone domes of Algiers' Casbah and the towering contemporary Djamaa El Djazair.",
            cover: wiki("Ketchaoua_Mosque.jpg", 900)
        },
        "Iraq": {
            desc: "The iconic 9th-century spiral Malwiya Minaret rising over ancient Abbasid Samarra.",
            cover: wiki("Great_Mosque_of_Samarra.jpg", 900)
        },
        "Lebanon": {
            desc: "Ottoman-inspired blue dome and yellow limestone arches in downtown Beirut.",
            cover: wiki("Mohammad_Al-Amin_Mosque_in_2026_02.jpg", 900)
        },
        "China": {
            desc: "Tang-and-Ming timber pavilions and carved Qur'anic wood walls in Xi'an and historic Beijing.",
            cover: wiki("Great_Mosque_of_Xi%27an,_view.JPG", 900)
        },
        "Russia": {
            desc: "Turquoise domes and soaring white minarets of Kul Sharif Mosque inside the Kazan Kremlin.",
            cover: wiki("Qol%C5%9F%C3%A4rif_Mosque.JPG", 900)
        },
        "United Kingdom": {
            desc: "Europe's pioneering timber eco-mosque in Cambridge alongside Britain's first purpose-built mosque in Woking.",
            cover: wiki("Cambridge_Central_Mosque_front.jpg", 900)
        },
        "Mali": {
            desc: "World-renowned Sudano-Sahelian earthen mosques of Djenné and ancient mudbrick scholarship in Timbuktu.",
            cover: wiki("Great_Mosque_of_Djenn%C3%A9_1.jpg", 900)
        },
        "Kazakhstan": {
            desc: "Snow-white Central Asian marble sanctuaries and golden domes rising across Astana.",
            cover: wiki("Hazret_Sultan_Mosque.jpg", 900)
        },
        "Azerbaijan": {
            desc: "Carved Shirvan-Absheron limestone facades in Baku and the Caucasus's ancient Shamakhi Juma Mosque.",
            cover: wiki("Heydar_Mosque.jpg", 900)
        },
        "Albania": {
            desc: "Frescoed Ottoman porticos in Tirana and historic lead-domed stone mosques in Shkodër and Berat.",
            cover: wiki("Et%27hem_Bey_Mosque_Tirana.jpg", 900)
        },
        "Senegal": {
            desc: "Monumental West African minarets in Touba and cliffside sanctuaries overlooking the Atlantic in Dakar.",
            cover: wiki("Great_Mosque_of_Touba.jpg", 900)
        },
        "Yemen": {
            desc: "Intricate carved stone geometry and one of the earliest mosques in Islamic history in ancient Sana'a.",
            cover: wiki("Al_Saleh_Mosque_Sanaa.jpg", 900)
        }
    };

    const RAW_PHOTOS = [
        // ==================== BANGLADESH (19) ====================
        {
            id: "bd-shat-gombuj",
            title: "Sixty Domed Mosque (Shat Gombuj)",
            city: "Bagerhat",
            country: "Bangladesh",
            era: "c. 1450s · Bengal Sultanate",
            url: wiki("%E0%A6%B7%E0%A6%BE%E0%A6%9F_%E0%A6%97%E0%A6%AE%E0%A7%8D%E0%A6%AC%E0%A7%81%E0%A6%9C_%E0%A6%AE%E0%A6%B8%E0%A6%9C%E0%A6%BF%E0%A6%A6_(_sixty_dome_mosque).jpg"),
            desc: "Built by Ulugh Khan Jahan in the historic Mosque City of Bagerhat, crowned by 77 low terracotta domes and inscribed as a UNESCO World Heritage Site."
        },
        {
            id: "bd-nine-dome",
            title: "Nine Dome Mosque",
            city: "Bagerhat",
            country: "Bangladesh",
            era: "15th Century · Khan Jahan Style",
            url: wiki("Nine_Dome_Mosque,_Bagerhat(%E0%A6%A8%E0%A6%AF%E0%A6%BC_%E0%A6%97%E0%A6%AE%E0%A7%8D%E0%A6%AC%E0%A7%81%E0%A6%9C_%E0%A6%AE%E0%A6%B8%E0%A6%9C%E0%A6%BF%E0%A6%A6,_%E0%A6%AC%E0%A6%BE%E0%A6%97%E0%A7%87%E0%A6%B0%E0%A6%B9%E0%A6%BE%E0%A6%9F)_(1).jpg"),
            desc: "Square Sultanate brick sanctuary standing beside Thakurdighi pond with three arched entrances on each side and curved corner towers."
        },
        {
            id: "bd-kusumba",
            title: "Kusumba Mosque",
            city: "Naogaon",
            country: "Bangladesh",
            era: "1558 CE · Afghan Rule",
            url: wiki("Kusumba_Mosque,_Naogaon.jpg"),
            desc: "Constructed in dark carved stone beside a tranquil pond in Manda, Naogaon—cherished as the Black Gem of Bengal."
        },
        {
            id: "bd-bagha",
            title: "Bagha Shahi Mosque",
            city: "Rajshahi",
            country: "Bangladesh",
            era: "1523 CE · Sultan Nusrat Shah",
            url: wiki("Bagha_Mosque,_Rajshahi,_Bangladesh_08.jpg"),
            desc: "Celebrated for its richly sculpted terracotta mango and floral plaques across five arched entrances in Rajshahi."
        },
        {
            id: "bd-choto-sona",
            title: "Choto Sona Mosque",
            city: "Chapainawabganj",
            country: "Bangladesh",
            era: "1493–1519 CE · Hussain Shahi",
            url: wiki("Choto_Sona_Mosque_2022.jpg"),
            desc: "The Small Golden Mosque of historic Gaur, prized for its stone-carved mihrabs and curved Bengali chala roof."
        },
        {
            id: "bd-goaldi",
            title: "Goaldi Mosque",
            city: "Sonargaon, Narayanganj",
            country: "Bangladesh",
            era: "1519 CE · Sultanate Capital",
            url: wiki("Goaldi_mosque,_Sonargaon,_Narayanganj.jpg"),
            desc: "Intimate single-domed Sultanate brick gem adorned with delicate terracotta scrollwork in ancient Sonargaon."
        },
        {
            id: "bd-baba-adam",
            title: "Baba Adam's Mosque",
            city: "Munshiganj",
            country: "Bangladesh",
            era: "1483 CE · Jalaluddin Fateh Shah",
            url: wiki("Baba_Adam%27s_Mosque.jpg"),
            desc: "Six-domed Sultanate brick jame mosque in Rampal, Munshiganj, famed for its scalloped terracotta wall niches."
        },
        {
            id: "bd-guthia",
            title: "Baitul Aman Mosque (Guthia)",
            city: "Wazirpur, Barishal",
            country: "Bangladesh",
            era: "Completed 2003",
            url: wiki("Guthia_Mosque_04.jpg"),
            desc: "Luminous twenty-domed sanctuary mirrored in a wide serene lake amidst landscaped gardens in Barishal."
        },
        {
            id: "bd-guthia-aerial",
            title: "Guthia Courtyard & Minaret",
            city: "Barishal",
            country: "Bangladesh",
            era: "Contemporary Bengali Design",
            url: wiki("Baitul_Aman_Mosque_01.jpg"),
            desc: "Soaring minaret, arched galleries, and calm turquoise waters welcoming visitors across southern Bengal."
        },
        {
            id: "bd-atia",
            title: "Atia Jame Mosque",
            city: "Delduar, Tangail",
            country: "Bangladesh",
            era: "1609 CE · Early Mughal",
            url: wiki("Atia_mosque.jpg"),
            desc: "Four-hundred-year-old terracotta mosque bridging Bengal Sultanate curves with early Mughal symmetry."
        },
        {
            id: "bd-201-dome",
            title: "201 Dome Mosque",
            city: "Gopalpur, Tangail",
            country: "Bangladesh",
            era: "Contemporary Architecture",
            url: wiki("201_Dome_mosque.jpg"),
            desc: "Monumental modern complex in Tangail crowned with 201 brass-tipped domes and slender corner minarets."
        },
        {
            id: "bd-bait-ur-rouf",
            title: "Bait Ur Rouf Mosque",
            city: "Dhaka",
            country: "Bangladesh",
            era: "2012 · Aga Khan Award Winner",
            url: wiki("Bait_Ur_Rouf_mosque.jpg"),
            desc: "Designed by Marina Tabassum with perforated terracotta brick walls that turn sunlight into living geometry."
        },
        {
            id: "bd-baitul-mukarram",
            title: "Baitul Mukarram National Mosque",
            city: "Dhaka",
            country: "Bangladesh",
            era: "Completed 1968",
            url: wiki("%E0%A6%AC%E0%A6%BE%E0%A6%AF%E0%A6%BC%E0%A6%A4%E0%A7%81%E0%A6%B2_%E0%A6%AE%E0%A7%8B%E0%A6%95%E0%A6%BE%E0%A6%B0%E0%A6%B0%E0%A6%AE.jpg"),
            desc: "Quiet sunlit prayer halls and symmetrical verandas inside Bangladesh's National Mosque."
        },
        {
            id: "bd-tara-masjid",
            title: "Tara Masjid (Star Mosque)",
            city: "Old Dhaka",
            country: "Bangladesh",
            era: "19th Century",
            url: wiki("Star_mosque.jpg"),
            desc: "Old Dhaka landmark adorned with cobalt-blue stars in traditional chinitikri porcelain mosaic."
        },
        {
            id: "bd-binat-bibi",
            title: "Binat Bibi Mosque",
            city: "Narinda, Old Dhaka",
            country: "Bangladesh",
            era: "1454 CE · Oldest Mosque in Dhaka",
            url: wiki("Binot_Bibi_mosque_in_Old_Dhaka.JPG"),
            desc: "Dhaka's oldest surviving mosque, built in 1454 CE by Bakht Binat during the reign of Sultan Nasiruddin Mahmud Shah."
        },
        {
            id: "bd-khan-mridha",
            title: "Khan Mohammad Mridha Mosque",
            city: "Lalbagh, Old Dhaka",
            country: "Bangladesh",
            era: "1705 CE · Mughal Era",
            url: wiki("Khan_Mohammad_Mridha_Mosque.jpg"),
            desc: "Three-domed Mughal mosque resting gracefully atop an elevated vaulted brick platform."
        },
        {
            id: "bd-sat-gambuj",
            title: "Sat Gambuj Mosque",
            city: "Mohammadpur, Dhaka",
            country: "Bangladesh",
            era: "c. 1680 CE · Shaista Khan",
            url: wiki("Sat_Gambuj_Mosque_001.jpg"),
            desc: "Seven-domed Mughal riverside sanctuary distinguished by its four hollow octagonal corner pavilions."
        },
        {
            id: "bd-hathazari-uloom",
            title: "Darul Uloom Hathazari",
            city: "Chattogram",
            country: "Bangladesh",
            era: "Founded 1901",
            url: wiki("Darul_Uloom_Hathazari.jpg", 900),
            desc: "Historic institution of classical Islamic scholarship framed by the palm groves of Chattogram."
        },
        {
            id: "bd-hathazari-mosque",
            title: "Hathazari Jame Mosque",
            city: "Chattogram",
            country: "Bangladesh",
            era: "Bengali Mosque Architecture",
            url: wiki("Hathazari_Madrasha_Mosque_outer_sight(3).jpg"),
            desc: "Multi-tiered white arched verandas and bright domes overlooking the courtyard in Hathazari."
        },

        // ==================== SAUDI ARABIA (9) ====================
        {
            id: "sa-kaaba",
            title: "The Holy Kaaba",
            city: "Makkah",
            country: "Saudi Arabia",
            era: "Sacred Sanctuary",
            url: "https://images.pexels.com/photos/5004002/pexels-photo-5004002.jpeg?auto=compress&cs=tinysrgb&w=1000",
            desc: "The spiritual heart of Islam in Makkah, draped in black silk Kiswah embroidered with gold calligraphic verses."
        },
        {
            id: "sa-kaaba-haram",
            title: "Al-Masjid Al-Haram Mataf",
            city: "Makkah",
            country: "Saudi Arabia",
            era: "Grand Sanctuary",
            url: wiki("Kaaba-Masjid_al-Haram.JPG"),
            desc: "Sweeping view across the luminous white marble mataf surrounding the Holy Kaaba."
        },
        {
            id: "sa-haram-minarets",
            title: "Minarets of Masjid Al-Haram",
            city: "Makkah",
            country: "Saudi Arabia",
            era: "Makkah Al-Mukarramah",
            url: "https://images.pexels.com/photos/20184065/pexels-photo-20184065/free-photo-of-great-mosque-in-mecca.jpeg?auto=compress&cs=tinysrgb&w=1000",
            desc: "Carved stone minarets rising majestically above the arched colonnades of the Grand Mosque."
        },
        {
            id: "sa-nabawi-full",
            title: "Al-Masjid an-Nabawi",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "1 AH (622 CE)",
            url: wiki("Al-Masjid_an_Nabawi.jpg"),
            desc: "The Prophet's Mosque in Madinah—a sanctuary of deep serenity, illuminated domes, and soaring minarets."
        },
        {
            id: "sa-green-dome",
            title: "Green Dome of Madinah",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Sacred Chamber Dome",
            url: "https://images.unsplash.com/photo-1504900385349-4cd5a6ac2874?q=80&w=1000&auto=format&fit=crop",
            desc: "The unmistakable emerald dome rising peacefully above the eastern wing of Al-Masjid an-Nabawi."
        },
        {
            id: "sa-nabawi-arches",
            title: "Arches of Masjid An-Nabawi",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Ablaq Colonnades",
            url: "https://images.unsplash.com/photo-1554976757-606d486f5d92?q=80&w=1000&auto=format&fit=crop",
            desc: "Rhythmic striped stone arches and brass-capped marble pillars lining the shaded walkways."
        },
        {
            id: "sa-quba",
            title: "Masjid Quba",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "First Mosque in Islam",
            url: wiki("Masjid_Quba_Mosque.jpg"),
            desc: "Established on the outskirts of Madinah in 622 CE, celebrated for its white courtyard and four minarets."
        },
        {
            id: "sa-haram-chandelier",
            title: "Sanctuary Chandelier",
            city: "Makkah",
            country: "Saudi Arabia",
            era: "Artisan Brass & Crystal",
            url: "https://images.unsplash.com/photo-1724044548235-477847cbc39c?q=80&w=1000&auto=format&fit=crop",
            desc: "Tiered gilded brass chandeliers casting soft amber light beneath vaulted sanctuary ceilings."
        },
        {
            id: "sa-madinah-dusk",
            title: "Minarets of Madinah at Dusk",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Hijazi-Mamluk Revival",
            url: "https://images.unsplash.com/photo-1739748067063-d789c43d134c?w=1000&auto=format&fit=crop&q=80",
            desc: "Slender illuminated minarets piercing the twilight sky as the evening adhan echoes across Madinah."
        },

        // ==================== PALESTINE (4) ====================
        {
            id: "ps-dome-rock",
            title: "Dome of the Rock",
            city: "Al-Quds",
            country: "Palestine",
            era: "691 CE · Umayyad Era",
            url: wiki("Dome_of_the_Rock_(1).jpg"),
            desc: "Octagonal sanctuary wrapped in cobalt ceramic tiles and crowned by its golden dome on the noble plateau."
        },
        {
            id: "ps-aqsa-steps",
            title: "Al-Aqsa Qibli Mosque",
            city: "Al-Quds",
            country: "Palestine",
            era: "First Qibla of Islam",
            url: wiki("Al-Aqsa_Mosque_from_Dome_of_the_Rock_steps.jpg"),
            desc: "View from the limestone colonnade steps toward the arched facade of the Qibli Mosque and Al-Kas fountain."
        },
        {
            id: "ps-aqsa-arches",
            title: "Limestone Arches of Al-Aqsa",
            city: "Al-Quds",
            country: "Palestine",
            era: "Noble Sanctuary",
            url: "https://images.pexels.com/photos/40017762/pexels-photo-40017762.jpeg?auto=compress&cs=tinysrgb&w=1000",
            desc: "Sunlit stone arcades opening onto the peaceful expanse of Masjid Al-Aqsa."
        },
        {
            id: "ps-aqsa-dome",
            title: "Historic Lead Dome of Al-Aqsa",
            city: "Al-Quds",
            country: "Palestine",
            era: "Historic Al-Quds",
            url: "https://images.pexels.com/photos/38539826/pexels-photo-38539826.jpeg?auto=compress&cs=tinysrgb&w=1000",
            desc: "Weathered Jerusalem limestone and sacred arches standing in quiet timelessness."
        },

        // ==================== TURKEY (6) ====================
        {
            id: "tr-blue-mosque",
            title: "Sultan Ahmed Mosque (Blue Mosque)",
            city: "Istanbul",
            country: "Turkey",
            era: "1616 CE · Classical Ottoman",
            url: wiki("Istanbul.Sultanahmet.BlueMosque.jpg"),
            desc: "Six slender minarets and cascading semi-domes anchoring Istanbul's historic Sultanahmet peninsula."
        },
        {
            id: "tr-suleymaniye",
            title: "Süleymaniye Mosque",
            city: "Istanbul",
            country: "Turkey",
            era: "1557 CE · Mimar Sinan",
            url: wiki("S%C3%BCleymaniye_Mosque.jpg"),
            desc: "Imperial Ottoman complex designed by Mimar Sinan overlooking the Golden Horn."
        },
        {
            id: "tr-hagia-sophia",
            title: "Hagia Sophia Grand Mosque",
            city: "Istanbul",
            country: "Turkey",
            era: "Historic Imperial Sanctuary",
            url: wiki("Hagia_Sophia_Grand_Mosque,_Istanbul,_T%C3%BCrkiye_(_Ank_Kumar,_Infosys_Limited)_05.jpg"),
            desc: "Monumental dome flanked by four Ottoman minarets standing across from Sultanahmet Square."
        },
        {
            id: "tr-selimiye",
            title: "Selimiye Mosque",
            city: "Edirne",
            country: "Turkey",
            era: "1575 CE · UNESCO Heritage",
            url: wiki("Selimiye_Mosque_Mosque_0175.jpg"),
            desc: "Praised by Mimar Sinan as his crowning achievement, unified beneath a single vast octagonal dome."
        },
        {
            id: "tr-ortakoy",
            title: "Ortaköy Mosque",
            city: "Istanbul",
            country: "Turkey",
            era: "1856 CE · Bosphorus Waterfront",
            url: wiki("Ortakoy_Mosque.jpg"),
            desc: "Tall arched windows capturing shimmering reflections from the waters of the Bosphorus."
        },
        {
            id: "tr-fatih-izmir",
            title: "Fatih Mosque",
            city: "Izmir",
            country: "Turkey",
            era: "Anatolian Stonework",
            url: wiki("Fatih_Mosque,_September_2019.jpg"),
            desc: "Warm hillside stone masonry and graceful Turkish dome nestled in historic Konak, Izmir."
        },

        // ==================== PAKISTAN (6) ====================
        {
            id: "pk-faisal",
            title: "Faisal Mosque",
            city: "Islamabad",
            country: "Pakistan",
            era: "1986 CE · Vedat Dalokay",
            url: wiki("Faisal_Mosque_-_ISB.jpg"),
            desc: "Eight-sided white marble shell inspired by a desert Bedouin tent against the backdrop of the Margalla Hills."
        },
        {
            id: "pk-badshahi",
            title: "Badshahi Mosque",
            city: "Lahore",
            country: "Pakistan",
            era: "1673 CE · Mughal Era",
            url: wiki("Badshahi_Mosque_Ambiance.jpg"),
            desc: "Carved red sandstone arches and three white marble domes crowning Lahore's historic walled city."
        },
        {
            id: "pk-wazir-khan",
            title: "Wazir Khan Mosque",
            city: "Lahore",
            country: "Pakistan",
            era: "1635 CE · Mughal Faience",
            url: wiki("7_Wazir_Khan_Mosque.jpg"),
            desc: "Celebrated across South Asia for its intricate kashi-kari glazed tilework and frescoed calligraphy."
        },
        {
            id: "pk-thatta",
            title: "Shah Jahan Mosque",
            city: "Thatta, Sindh",
            country: "Pakistan",
            era: "1647 CE · 93 Domes",
            url: wiki("Shah_Jahan_Mosque,_Thatta.JPG"),
            desc: "Engineered with ninety-three acoustic domes and dazzling cobalt-and-turquoise Sindhi tile mosaics."
        },
        {
            id: "pk-mahabat-khan",
            title: "Mahabat Khan Mosque",
            city: "Peshawar",
            country: "Pakistan",
            era: "1630 CE · Shah Jahan Era",
            url: wiki("Mohabbat_Khan_Mosque.jpg"),
            desc: "Whitewashed Mughal facade, floral stucco arches, and twin fluted minarets in old Peshawar."
        },
        {
            id: "pk-tooba",
            title: "Masjid-e-Tooba",
            city: "Karachi",
            country: "Pakistan",
            era: "1969 CE · Single-Dome Span",
            url: wiki("Masjid_e_Tooba.jpg"),
            desc: "Crafted in pure white marble with one of the world's largest single-span unsupported domes."
        },

        // ==================== INDIA (9) ====================
        {
            id: "in-jama-delhi",
            title: "Jama Masjid",
            city: "Old Delhi",
            country: "India",
            era: "1656 CE · Emperor Shah Jahan",
            url: wiki("Jama_Masjid,_Delhi.jpg"),
            desc: "Striped red sandstone and white marble domes overlooking the grand elevated courtyard of Old Delhi."
        },
        {
            id: "in-jama-courtyard",
            title: "Courtyard of Jama Masjid",
            city: "Old Delhi",
            country: "India",
            era: "17th Century Mughal",
            url: wiki("Jama_Masjid,_Delhi_-_IMGL5299_(cropped).jpg"),
            desc: "Expansive sandstone plaza framed by towering minarets and symmetrical arched cloisters."
        },
        {
            id: "in-taj-ul-masajid",
            title: "Taj-ul-Masajid",
            city: "Bhopal",
            country: "India",
            era: "19th Century · Begums of Bhopal",
            url: wiki("Taj-ul-masajid.jpg"),
            desc: "The Crown Among Mosques—pink sandstone facade flanked by two towering octagonal minarets and marble domes."
        },
        {
            id: "in-taj-ul-interior",
            title: "Taj-ul-Masajid Prayer Hall",
            city: "Bhopal",
            country: "India",
            era: "Mughal-Bhopal Architecture",
            url: wiki("Taj-ul-Masajid_inside.jpg"),
            desc: "Cusped arches and soaring stone piers filtering soft daylight into the vast sanctuary."
        },
        {
            id: "in-mecca-masjid",
            title: "Mecca Masjid",
            city: "Hyderabad",
            country: "India",
            era: "1694 CE · Qutb Shahi Era",
            url: wiki("Mecca_Masjid.jpg"),
            desc: "Monumental granite triple-arched facade standing beside Charminar in historic Hyderabad."
        },
        {
            id: "in-fatehpur",
            title: "Jama Masjid of Fatehpur Sikri",
            city: "Agra",
            country: "India",
            era: "1571 CE · Mughal Sandstone",
            url: wiki("Facade_of_Jama_Masjid_Mosque_-_Fatehpur_Sikri_-_Uttar_Pradesh_-_India_-_02_(12635167763).jpg"),
            desc: "Rich red sandstone iwans inlaid with white marble geometric patterns in Akbar's imperial city."
        },
        {
            id: "in-hazratbal",
            title: "Hazratbal Sanctuary",
            city: "Srinagar, Kashmir",
            country: "India",
            era: "Dal Lake Waterfront",
            url: wiki("Hazratbal_Mosque.JPG"),
            desc: "Gleaming white marble dome framed by the misty Zabarwan mountains along the shores of Dal Lake."
        },
        {
            id: "in-ahmedabad",
            title: "Jama Masjid of Ahmedabad",
            city: "Ahmedabad",
            country: "India",
            era: "1424 CE · Gujarat Sultanate",
            url: wiki("Jama_masjid_ahmedabad.jpg"),
            desc: "Honey-colored sandstone sanctuary supported by 260 intricately carved pillars and pierced stone jali screens."
        },
        {
            id: "in-gulbarga",
            title: "Jama Masjid of Gulbarga",
            city: "Kalaburagi, Karnataka",
            country: "India",
            era: "1367 CE · Bahmani Sultanate",
            url: wiki("Gulbarga_Jama_Masjid.jpg"),
            desc: "Rare completely covered hypostyle mosque inspired by Córdoba, crowned by dozens of whitewashed domes."
        },

        // ==================== MALAYSIA (8) ====================
        {
            id: "my-ubudiah",
            title: "Ubudiah Royal Mosque",
            city: "Kuala Kangsar, Perak",
            country: "Malaysia",
            era: "1917 CE · Indo-Saracenic",
            url: wiki("Ubudiah_Mosque,_circa_2023.jpg"),
            desc: "Gilded onion domes and crisp white marble minarets forming one of Malaysia's most admired royal mosques."
        },
        {
            id: "my-zahir",
            title: "Zahir Mosque",
            city: "Alor Setar, Kedah",
            country: "Malaysia",
            era: "1912 CE · State Mosque",
            url: wiki("Masjid_Zahar._(Zahir_Mosque).jpg"),
            desc: "Five dark domes representing the Five Pillars of Islam rising above tranquil colonnaded verandas."
        },
        {
            id: "my-putra-ext",
            title: "Putra Mosque",
            city: "Putrajaya",
            country: "Malaysia",
            era: "Completed 1999",
            url: wiki("Putra_Mosque_95164719_02daf597ec.jpg"),
            desc: "Rose-tinted granite sanctuary rising gracefully beside the calm waters of Putrajaya Lake."
        },
        {
            id: "my-putra-int",
            title: "Putra Mosque Dome Interior",
            city: "Putrajaya",
            country: "Malaysia",
            era: "Malay-Islamic Geometry",
            url: wiki("Interior_of_Putra_Mosque.jpg"),
            desc: "Delicate radial ribbing and soft rose-pink arabesques soaring above the prayer hall."
        },
        {
            id: "my-negara-ext",
            title: "Masjid Negara (National Mosque)",
            city: "Kuala Lumpur",
            country: "Malaysia",
            era: "1965 CE · Modernist Landmark",
            url: wiki("National_mosque,_Malaysia.JPG"),
            desc: "Iconic 16-pointed folded star roof symbolizing an open umbrella of shelter surrounded by reflecting pools."
        },
        {
            id: "my-negara-int",
            title: "Masjid Negara Prayer Hall",
            city: "Kuala Lumpur",
            country: "Malaysia",
            era: "Contemporary Malaysian Design",
            url: wiki("Malaysia_National_Mosque_inside.jpg"),
            desc: "Geometric fretwork screens and vaulted blue-and-gold pleated ceiling bathed in natural light."
        },
        {
            id: "my-jamek",
            title: "Masjid Jamek Sultan Abdul Samad",
            city: "Kuala Lumpur",
            country: "Malaysia",
            era: "1909 CE · River Confluence",
            url: wiki("Masjid_Jamek_(18792750258).jpg"),
            desc: "Striped red-brick and white plaster Moorish domes standing where the Klang and Gombak rivers meet."
        },
        {
            id: "my-melaka",
            title: "Malacca Straits Mosque",
            city: "Melaka",
            country: "Malaysia",
            era: "Completed 2006",
            url: wiki("Malacca_Straits_Mosque_(photo_6).jpg"),
            desc: "Built on stilts above the shimmering waters of the Straits of Malacca, glowing gold at sunset."
        },

        // ==================== MOROCCO (7) ====================
        {
            id: "ma-hassan-plaza",
            title: "Hassan II Mosque",
            city: "Casablanca",
            country: "Morocco",
            era: "Completed 1993",
            url: wiki("Hassan_II_Mosque_Plaza.jpg"),
            desc: "Perched on the Atlantic shore with a 210-meter carved stone minaret and emerald zellij tiled roof."
        },
        {
            id: "ma-hassan-reflection",
            title: "Hassan II Courtyard Reflection",
            city: "Casablanca",
            country: "Morocco",
            era: "Maghrebi Craftsmanship",
            url: wiki("Mezquita_Hassan_II_(reflejo_en_agua).jpg"),
            desc: "Geometric Maghrebi arches mirrored across the rain-washed marble esplanade."
        },
        {
            id: "ma-koutoubia",
            title: "Koutoubia Mosque",
            city: "Marrakech",
            country: "Morocco",
            era: "12th Century Almohad",
            url: wiki("Koutoubia_Mosque_(34383957483).jpg"),
            desc: "Sandstone Almohad minaret crowned with gilded copper orbs rising above Marrakech's palm groves."
        },
        {
            id: "ma-qarawiyyin",
            title: "Al-Qarawiyyin Mosque Courtyard",
            city: "Fez",
            country: "Morocco",
            era: "Founded 859 CE · Fatima al-Fihri",
            url: wiki("Al-Qarawiyyin_university_mosque_courtyard.jpg"),
            desc: "Carved cedarwood eaves, zellij mosaic fountains, and horseshoe arches inside historic Fez."
        },
        {
            id: "ma-hassan-tower",
            title: "Hassan Tower & Stone Columns",
            city: "Rabat",
            country: "Morocco",
            era: "1195 CE · Almohad Dynasty",
            url: wiki("Hassan_Tower_and_columns_(Rabat,_Morocco)_(15126547404).jpg"),
            desc: "Red sandstone minaret rising over an open forest of carved stone columns overlooking the Bou Regreg river."
        },
        {
            id: "ma-tinmal",
            title: "Great Mosque of Tinmal",
            city: "High Atlas Mountains",
            country: "Morocco",
            era: "1156 CE · Almohad Prototype",
            url: wiki("Tinmal_Mosque_DSCF8500.jpg"),
            desc: "Earthen-ochre mountain sanctuary whose graceful pointed arches became the blueprint for North African mosques."
        },
        {
            id: "ma-moulay-idriss",
            title: "Cylindrical Minaret of Moulay Idriss",
            city: "Moulay Idriss Zerhoun",
            country: "Morocco",
            era: "Green Zellij Calligraphy",
            url: wiki("Mosque_of_Moulay_Idriss.jpg"),
            desc: "Morocco's only cylindrical minaret, wrapped in emerald-green tilework spelling Kufic inscriptions."
        },

        // ==================== UZBEKISTAN (6) ====================
        {
            id: "uz-registan",
            title: "Registan Square",
            city: "Samarkand",
            country: "Uzbekistan",
            era: "15th–17th Century Timurid",
            url: wiki("Registan_square_Samarkand.jpg"),
            desc: "Three monumental Silk Road madrasas clad in turquoise mosaic, lapis glaze, and geometric Kufic script."
        },
        {
            id: "uz-bibi-khanym",
            title: "Bibi-Khanym Mosque",
            city: "Samarkand",
            country: "Uzbekistan",
            era: "1404 CE · Timurid Jewel",
            url: wiki("Bibi-Khanym_Mosque_-_Samarkand_-_Uzbekistan_(7488230850).jpg"),
            desc: "Soaring turquoise-ribbed dome and monumental pishtaq portal built at the zenith of Samarkand."
        },
        {
            id: "uz-shah-i-zinda",
            title: "Shah-i-Zinda Avenue",
            city: "Samarkand",
            country: "Uzbekistan",
            era: "11th–15th Century Tilework",
            url: wiki("Shah-i-Zinda.jpg"),
            desc: "Luminous corridor of cobalt and aquamarine majolica domes glowing under Central Asian sunlight."
        },
        {
            id: "uz-po-i-kalyan",
            title: "Po-i-Kalyan Complex",
            city: "Bukhara",
            country: "Uzbekistan",
            era: "12th–16th Century",
            url: wiki("Po-i-Kalyan_in_Bukhara.jpg"),
            desc: "The towering brick Kalyan Minaret standing sentinel over Bukhara's turquoise-domed courtyard."
        },
        {
            id: "uz-kalyan-mosque",
            title: "Kalyan Friday Mosque",
            city: "Bukhara",
            country: "Uzbekistan",
            era: "15th Century Bukhara",
            url: wiki("Kalyan_Mosque.jpg"),
            desc: "Expansive brick courtyard bordered by 288 domed bays in the heart of ancient Bukhara."
        },
        {
            id: "uz-juma-khiva",
            title: "Juma Mosque of Khiva",
            city: "Khiva",
            country: "Uzbekistan",
            era: "10th–18th Century · 212 Columns",
            url: wiki("Juma_Mosque_(Khiva)_01.jpg"),
            desc: "Hypostyle forest of 212 intricately carved black-elm wooden pillars lit by peaceful open skylights."
        },

        // ==================== EGYPT (5) ====================
        {
            id: "eg-sultan-hassan",
            title: "Sultan Hassan Mosque Courtyard",
            city: "Cairo",
            country: "Egypt",
            era: "1363 CE · Mamluk Era",
            url: wiki("Al_Sultan_Hassan_Mosque.jpg"),
            desc: "Monumental four-iwan stone courtyard and domed ablution pavilion at the heart of Mamluk Cairo."
        },
        {
            id: "eg-al-azhar",
            title: "Al-Azhar Mosque",
            city: "Cairo",
            country: "Egypt",
            era: "970 CE · Fatimid Cairo",
            url: wiki("Al_Azhar_Mosque.jpg"),
            desc: "Carved stone minarets and sunlit white courtyard of one of the world's oldest centers of Islamic learning."
        },
        {
            id: "eg-muhammad-ali",
            title: "Mosque of Muhammad Ali",
            city: "Cairo Citadel",
            country: "Egypt",
            era: "1848 CE · Alabaster Mosque",
            url: wiki("The_great_Mosque_of_Muhammad_Ali_Pasha_-_Cairo.jpg"),
            desc: "Cascading Ottoman domes and twin slender minarets crowning Cairo's historic Citadel skyline."
        },
        {
            id: "eg-sultan-exterior",
            title: "Mosque-Madrasa of Sultan Hassan",
            city: "Cairo",
            country: "Egypt",
            era: "14th Century Mamluk",
            url: wiki("Al-Sultan_Hassan_Mosque.jpg"),
            desc: "Towering limestone walls and recessed portals rising above Salah al-Din Square."
        },
        {
            id: "eg-ibn-tulun",
            title: "Mosque of Ibn Tulun",
            city: "Cairo",
            country: "Egypt",
            era: "879 CE · Abbasid Era",
            url: wiki("Ibn-Tulun_mosque_in_Cairo.jpg"),
            desc: "Cairo's oldest intact mosque, admired for its serene brick arcades and unique spiral minaret."
        },

        // ==================== UAE (5) ====================
        {
            id: "ae-zayed-courtyard",
            title: "Sheikh Zayed Grand Mosque",
            city: "Abu Dhabi",
            country: "UAE",
            era: "Completed 2007",
            url: wiki("Sheikh_Zayed_Grand_Mosque_@_Abu_Dhabi_(15856602738).jpg"),
            desc: "Eighty-two white Macedonian marble domes and expansive floral mosaic courtyards under desert skies."
        },
        {
            id: "ae-zayed-arcade",
            title: "Colonnades of Abu Dhabi",
            city: "Abu Dhabi",
            country: "UAE",
            era: "Contemporary Marble",
            url: wiki("Sheikh_Zayed_Grand_Mosque_@_Abu_Dhabi_(15424395673).jpg"),
            desc: "Reflecting pools mirroring gilded palm-cap columns and serene arched galleries."
        },
        {
            id: "ae-al-noor",
            title: "Al Noor Mosque",
            city: "Sharjah",
            country: "UAE",
            era: "Ottoman-Inspired · 2005",
            url: wiki("AL_NOOR_MOSQUE_AND_ISLAND.jpg"),
            desc: "Graceful cascading domes and twin minarets overlooking Khaled Lagoon in Sharjah."
        },
        {
            id: "ae-jumeirah",
            title: "Jumeirah Mosque Dome Interior",
            city: "Dubai",
            country: "UAE",
            era: "Fatimid Revival · 1979",
            url: wiki("Interior_at_Jumeirah_Mosque.jpg"),
            desc: "Warm honey-hued calligraphic bands and radiating floral geometry beneath the central dome."
        },
        {
            id: "ae-al-bidya",
            title: "Al Bidya Mosque",
            city: "Fujairah",
            country: "UAE",
            era: "15th Century · Oldest in UAE",
            url: wiki("Al_Bidya_Mosque.jpg"),
            desc: "Intimate earthen-stone sanctuary topped by four spiral domes nestled below the Hajar Mountains."
        },

        // ==================== INDONESIA (5) ====================
        {
            id: "id-baiturrahman",
            title: "Baiturrahman Grand Mosque",
            city: "Banda Aceh",
            country: "Indonesia",
            era: "1881 CE · Aceh Heritage",
            url: wiki("Baiturrahman_Mosque.jpg"),
            desc: "Bright white facades and dark wooden-shingled domes overlooking reflecting pools in Banda Aceh."
        },
        {
            id: "id-istiqlal",
            title: "Istiqlal Mosque Prayer Hall",
            city: "Jakarta",
            country: "Indonesia",
            era: "Completed 1978",
            url: wiki("Jakarta_-_Istiqlal_Mosque,_interior.jpg"),
            desc: "Southeast Asia's largest prayer hall, framed by twelve monumental steel-clad columns."
        },
        {
            id: "id-solo-zayed",
            title: "Sheikh Zayed Grand Mosque Solo",
            city: "Surakarta, Central Java",
            country: "Indonesia",
            era: "Completed 2022",
            url: wiki("MAGHRIB_DI_MASJID_RAYA_SYEIKH_ZAYED,_SOLO.jpg"),
            desc: "White marble domes and golden filigree glowing softly at Maghrib in Surakarta."
        },
        {
            id: "id-menara-kudus",
            title: "Menara Kudus Mosque",
            city: "Kudus, Central Java",
            country: "Indonesia",
            era: "1549 CE · Sunan Kudus",
            url: wiki("Masjid_Menara_Kudus.jpg"),
            desc: "Iconic red-brick drum tower showcasing early Javanese-Islamic architectural harmony."
        },
        {
            id: "id-demak",
            title: "Great Mosque of Demak",
            city: "Demak, Central Java",
            country: "Indonesia",
            era: "1479 CE · Wali Songo",
            url: wiki("Masjid_demak.jpg"),
            desc: "One of Indonesia's oldest mosques, celebrated for its three-tiered teakwood pendopo roof."
        },

        // ==================== OMAN (4) ====================
        {
            id: "om-sultan-qaboos",
            title: "Sultan Qaboos Grand Mosque",
            city: "Muscat",
            country: "Oman",
            era: "Completed 2001",
            url: wiki("Sultan_Qaboos_Grand_Mosque_(1).jpg"),
            desc: "Warm sandstone arches, five symbolic minarets, and manicured courtyard gardens in Muscat."
        },
        {
            id: "om-muscat-galleries",
            title: "Muscat Grand Mosque Galleries",
            city: "Muscat",
            country: "Oman",
            era: "Contemporary Omani Craft",
            url: wiki("Sultan_Qaboos_Grand_Mosque_(20510921245).jpg"),
            desc: "Golden mosaic dome rising above tranquil sunlit sandstone walkways."
        },
        {
            id: "om-nizwa",
            title: "Sultan Qaboos Mosque of Nizwa",
            city: "Nizwa",
            country: "Oman",
            era: "Oasis Fortress Town",
            url: wiki("As_Sultan_Qaboos_Mosque,_Nizwa,_Oman_(4324808056).jpg"),
            desc: "Turquoise-and-gold glazed dome shining beside the historic date-palm oasis of Nizwa."
        },
        {
            id: "om-muttrah",
            title: "Muttrah Corniche Mosque at Dawn",
            city: "Muttrah, Muscat",
            country: "Oman",
            era: "Harborfront Architecture",
            url: wiki("Mosque_in_Muttrah.jpg"),
            desc: "Ornate blue mosaic dome catching early morning light along Muscat's historic harbor."
        },

        // ==================== BRUNEI (4) ====================
        {
            id: "bn-saifuddien",
            title: "Sultan Omar Ali Saifuddien Mosque",
            city: "Bandar Seri Begawan",
            country: "Brunei",
            era: "Completed 1958",
            url: wiki("Sultan_Omar_Ali_Saifuddien_Mosque_(17971529663).jpg"),
            desc: "Italian marble colonnades and a pure gold dome reflected across a tranquil artificial lagoon."
        },
        {
            id: "bn-jame-asr",
            title: "Jame' Asr Hassanil Bolkiah Mosque",
            city: "Bandar Seri Begawan",
            country: "Brunei",
            era: "Completed 1994",
            url: wiki("Jame%27_Asr_Hassanil_Bolkiah_Mosque_%282023%29_01.jpg"),
            desc: "Twenty-nine golden domes set amidst terraced gardens and ornate turquoise fountains."
        },
        {
            id: "bn-shaliheen-ext",
            title: "Ash-Shaliheen Mosque",
            city: "Bandar Seri Begawan",
            country: "Brunei",
            era: "2012 · Abdel-Wahed El-Wakil",
            url: wiki("Ash-Shaliheen_Mosque,_Brunei_Darussalam(outside).JPG"),
            desc: "Moroccan-inspired turquoise tiled roofs, horseshoe arches, and tranquil courtyard fountains."
        },
        {
            id: "bn-shaliheen-int",
            title: "Ash-Shaliheen Prayer Sanctuary",
            city: "Bandar Seri Begawan",
            country: "Brunei",
            era: "Classical Timber & Tilework",
            url: wiki("Ash-Shaliheen_Mosque,_Brunei_Darussalam(inside).JPG"),
            desc: "Retractable sunlit courtyard glass ceiling casting serene warmth onto carved stone arches."
        },

        // ==================== BOSNIA & HERZEGOVINA (4) ====================
        {
            id: "ba-gazi-husrev",
            title: "Gazi Husrev-beg Mosque",
            city: "Sarajevo",
            country: "Bosnia & Herzegovina",
            era: "1532 CE · Ottoman Bosnia",
            url: wiki("Gazi_Husrev-beg%27s_Mosque_01.jpg"),
            desc: "Heart of Sarajevo's historic Baščaršija, graced by lead-covered domes and a shaded šadrvan fountain."
        },
        {
            id: "ba-emperor",
            title: "Emperor's Mosque (Careva Džamija)",
            city: "Sarajevo",
            country: "Bosnia & Herzegovina",
            era: "1457 CE · Oldest in Sarajevo",
            url: wiki("Emperor%C2%B4s_Mosque_(Sarajevo).jpg"),
            desc: "Graceful Ottoman dome and arched portico rising along the left bank of the Miljacka River."
        },
        {
            id: "ba-koski-mehmed",
            title: "Koski Mehmed Pasha Mosque",
            city: "Mostar",
            country: "Bosnia & Herzegovina",
            era: "1618 CE · Neretva River",
            url: wiki("Koski_Mehmed_Pasha_Mosque.jpg"),
            desc: "Slender stone minaret rising beside the emerald waters of the Neretva River in Mostar."
        },
        {
            id: "ba-travnik",
            title: "Sulejmanija Mosque of Travnik",
            city: "Travnik",
            country: "Bosnia & Herzegovina",
            era: "Ottoman Painted Facade",
            url: wiki("Travnik_mosque_01.jpg"),
            desc: "Charming Bosnian mosque famed for its painted floral exterior and traditional bazaar arcade below."
        },

        // ==================== JORDAN (4) ====================
        {
            id: "jo-king-abdullah",
            title: "King Abdullah I Mosque",
            city: "Amman",
            country: "Jordan",
            era: "Completed 1989",
            url: wiki("King_Abdullah_I_Mosque,_Amman.jpg"),
            desc: "Octagonal white-stone sanctuary topped by Amman's unmistakable fluted blue mosaic dome."
        },
        {
            id: "jo-king-mihrab",
            title: "Mihrab of King Abdullah I Mosque",
            city: "Amman",
            country: "Jordan",
            era: "Jordanian Tilework",
            url: wiki("King_Abdullah_I_Mosque_(32).jpg"),
            desc: "Geometrically carved prayer niche framed in deep azure ceramic bands and Arabic calligraphy."
        },
        {
            id: "jo-abu-darwish",
            title: "Abu Darwish Mosque",
            city: "Jabal Al-Ashrafieh, Amman",
            country: "Jordan",
            era: "1961 CE · Ablaq Stonework",
            url: wiki("Amman-The_Abu_Darwish_Mosque.jpg"),
            desc: "Crowning one of Amman's seven hills with striking alternating black basalt and white limestone courses."
        },
        {
            id: "jo-husseini",
            title: "Grand Al-Husseini Mosque",
            city: "Downtown Amman",
            country: "Jordan",
            era: "1924 CE · Umayyad Site",
            url: wiki("Al-Husseini_Mosque_Amman_Jordan_%D8%A7%D9%84%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%AD%D8%B3%D9%8A%D9%86%D9%8A_2668.jpg"),
            desc: "Pink-and-white stone downtown landmark built upon the historic foundations of Amman's early Umayyad mosque."
        },

        // ==================== TUNISIA (4) ====================
        {
            id: "tn-kairouan-pano",
            title: "Great Mosque of Kairouan",
            city: "Kairouan",
            country: "Tunisia",
            era: "670 CE · Uqba ibn Nafi",
            url: wiki("Great_Mosque_of_Kairouan_Panorama_-_Grande_Mosqu%C3%A9e_de_Kairouan_Panorama.jpg"),
            desc: "Expansive paved limestone courtyard and triple-tiered square minaret—one of Islam's oldest sanctuaries."
        },
        {
            id: "tn-kairouan-tower",
            title: "Minaret of Uqba Mosque",
            city: "Kairouan",
            country: "Tunisia",
            era: "9th Century Aghlabid",
            url: wiki("The_Great_Mosque_of_Kairouan,_Tunisia.jpg"),
            desc: "The world's oldest standing minaret, rising in monumental stepped limestone above Kairouan."
        },
        {
            id: "tn-zaytuna-ext",
            title: "Al-Zaytuna Mosque Courtyard",
            city: "Tunis",
            country: "Tunisia",
            era: "698 CE · Historic Medina",
            url: wiki("Al_zaytuna_mosque_architecture.jpg"),
            desc: "Square sandstone minaret and classical columned galleries in the heart of the Medina of Tunis."
        },
        {
            id: "tn-zaytuna-int",
            title: "Al-Zaytuna Prayer Hall",
            city: "Tunis",
            country: "Tunisia",
            era: "North African Heritage",
            url: wiki("Al-Zaytuna_Mosque.JPG"),
            desc: "Serene arched aisles and antique marble capitals housing centuries of North African scholarship."
        },

        // ==================== SPAIN (3) ====================
        {
            id: "es-cordoba-arches",
            title: "Great Mosque of Córdoba",
            city: "Córdoba",
            country: "Spain",
            era: "785 CE · Umayyad Al-Andalus",
            url: wiki("Mosque_of_Cordoba.jpg"),
            desc: "Hypostyle forest of iconic red-and-white striped double horseshoe arches resting on marble columns."
        },
        {
            id: "es-cordoba-patio",
            title: "Patio de los Naranjos",
            city: "Córdoba",
            country: "Spain",
            era: "Andalusian Courtyard",
            url: wiki("Great_Mosque_of_Cordoba,_open_courtyard_(3)_(29807927286).jpg"),
            desc: "Fragrant orange-tree courtyard and limestone arcades adjoining the historic prayer hall of Córdoba."
        },
        {
            id: "es-alhambra",
            title: "Courtyard of the Alhambra",
            city: "Granada",
            country: "Spain",
            era: "14th Century Nasrid",
            url: wiki("Alhambra_Palace,_Inner_Courtyard.jpg"),
            desc: "Mirror-still reflecting pool framed by myrtle hedges and delicate carved stucco arches in Granada."
        },

        // ==================== QATAR (2) ====================
        {
            id: "qa-state-mosque",
            title: "Imam Muhammad ibn Abd al-Wahhab Mosque",
            city: "Doha",
            country: "Qatar",
            era: "Completed 2011 · 93 Domes",
            url: wiki("Doha_Imam_Muhammad_ibn_Abd_al-Wahhab_Mosque_Exterior_8.jpg"),
            desc: "Qatar's State Grand Mosque crafted in traditional desert sandstone with ninety-three luminous domes."
        },
        {
            id: "qa-education-city",
            title: "Education City Mosque (Minaretein)",
            city: "Al Rayyan, Doha",
            country: "Qatar",
            era: "2015 · Mangera Yvars",
            url: wiki("View_from_Education_City_Mosque_Qatar.jpg"),
            desc: "Contemporary architectural sculpture resting on five calligraphic pillars pointing toward Makkah."
        },

        // ==================== SINGAPORE (2) ====================
        {
            id: "sg-sultan",
            title: "Sultan Mosque (Masjid Sultan)",
            city: "Kampong Glam",
            country: "Singapore",
            era: "1928 CE · Indo-Saracenic",
            url: wiki("The_Sultan_Mosque,_Singapore_(2887233254).jpg"),
            desc: "Golden domes ringed with glass-bottle finials anchoring historic Bussorah Street in Singapore."
        },
        {
            id: "sg-abdul-gafoor",
            title: "Masjid Abdul Gafoor",
            city: "Little India",
            country: "Singapore",
            era: "1907 CE · National Monument",
            url: wiki("Little_India_-_Abdul_Gafoor_Mosque_-_front_with_shahada.jpg"),
            desc: "Cream-and-emerald pediment adorned with an ornate sunburst calligraphy medallion."
        },

        // ==================== SYRIA (2) ====================
        {
            id: "sy-umayyad-court",
            title: "Umayyad Mosque of Damascus",
            city: "Damascus",
            country: "Syria",
            era: "715 CE · Caliph Al-Walid I",
            url: wiki("The_Umayyad_Mosque_in_Damascus.jpg"),
            desc: "Polished marble courtyard, vaulted treasury dome, and golden mosaics of ancient Damascus."
        },
        {
            id: "sy-umayyad-int",
            title: "Prayer Hall of the Umayyad Mosque",
            city: "Damascus",
            country: "Syria",
            era: "Early Islamic Masterpiece",
            url: wiki("Bright_colors_from_inside_the_Umayyad_Mosque_in_Damascus.jpg"),
            desc: "Warm stained glass and classical stone colonnades illuminating Damascus's grand sanctuary."
        },
        // ==================== MORE BANGLADESH (+6 -> 25 TOTAL) ====================
        {
            id: "bd-kherua",
            title: "Kherua Mosque",
            city: "Sherpur, Bogura",
            country: "Bangladesh",
            era: "1582 CE · Sultanate-Mughal Transition",
            url: wiki("Kherua_Mosque.jpg"),
            desc: "Three-domed terracotta brick sanctuary built by Nawab Mirza Murad Khan amid quiet green meadows in Bogura."
        },
        {
            id: "bd-sura",
            title: "Sura Mosque",
            city: "Ghoraghat, Dinajpur",
            country: "Bangladesh",
            era: "16th Century · Hussain Shahi",
            url: wiki("Sura_Mosque.jpg"),
            desc: "Single-domed Sultanate stone-and-brick gem in Dinajpur noted for its carved black basalt mihrab and terracotta reliefs."
        },
        {
            id: "bd-nayabad",
            title: "Nayabad Mosque",
            city: "Kaharole, Dinajpur",
            country: "Bangladesh",
            era: "1793 CE · Late Mughal",
            url: wiki("Nayabad_Mosque_with_donation_box_in_Dinajpur,_Bangladesh.jpg"),
            desc: "Three-domed terracotta mosque adorned with over a hundred sculpted brick floral panels along the Dhepa River."
        },
        {
            id: "bd-boro-sharifpur",
            title: "Boro Sharifpur Jame Mosque",
            city: "Monohorgonj, Cumilla",
            country: "Bangladesh",
            era: "1706 CE · Mughal Bengal",
            url: wiki("Boro_Sharifpur_Jame_Mosque_cumilla.jpg"),
            desc: "Three-domed heritage mosque beside a serene dighi pond, among Cumilla's oldest standing sanctuaries."
        },
        {
            id: "bd-andarkilla",
            title: "Andarkilla Shahi Jame Mosque",
            city: "Chattogram",
            country: "Bangladesh",
            era: "1667 CE · Subahdar Shaista Khan",
            url: wiki("Andarkilla_Mosque_from_south.jpg"),
            desc: "Hilltop Mughal stone-and-brick mosque overlooking historic Chattogram, built to mark the city's 17th-century heritage."
        },
        {
            id: "bd-majidbaria",
            title: "Majidbaria Shahi Mosque",
            city: "Mirzaganj, Patuakhali",
            country: "Bangladesh",
            era: "1465 CE · Ruknuddin Barbak Shah",
            url: wiki("Majidbaria_Shahi_Mosque_2026_(1).jpg"),
            desc: "One of the earliest Sultanate mosques in southern coastal Bengal, crafted with warm lime-mortar and terracotta."
        },

        // ==================== MORE TURKEY (+3 -> 9 TOTAL) ====================
        {
            id: "tr-new-mosque",
            title: "Yeni Cami (New Mosque)",
            city: "Eminönü, Istanbul",
            country: "Turkey",
            era: "1665 CE · Imperial Ottoman",
            url: wiki("New_Mosque_(Istanbul)_view.jpg"),
            desc: "Pyramidal cascade of sixty-six domes and twin minarets greeting travelers along the Golden Horn waterfront."
        },
        {
            id: "tr-rustem-pasha",
            title: "Rüstem Pasha Mosque",
            city: "Eminönü, Istanbul",
            country: "Turkey",
            era: "1563 CE · Mimar Sinan",
            url: wiki("R%C3%BCstem_Pasha_Mosque,_Istanbul_(10142274836).jpg"),
            desc: "Elevated above the historic spice bazaar lanes and famed for its jewel-like walls of cobalt and crimson Iznik tiles."
        },
        {
            id: "tr-rustem-tiles",
            title: "Iznik Tilework of Rüstem Pasha",
            city: "Istanbul",
            country: "Turkey",
            era: "16th Century Ottoman Ceramics",
            url: wiki("655-Istanbul_R%C3%BCstem_Pasha_Mosque-0910-1814.jpg"),
            desc: "Hand-painted tulip, carnation, and arabesque ceramic panels representing the height of classical Iznik artistry."
        },

        // ==================== MORE SYRIA (+3 -> 5 TOTAL) ====================
        {
            id: "sy-aleppo",
            title: "Great Mosque of Aleppo",
            city: "Aleppo",
            country: "Syria",
            era: "8th–14th Century · UNESCO Heritage",
            url: wiki("Great_Mosque_of_Aleppo,_Aleppo,_Syria.jpg"),
            desc: "Broad patterned limestone courtyard and carved colonnades in the ancient walled city of Aleppo."
        },
        {
            id: "sy-khalid-walid",
            title: "Khalid ibn al-Walid Mosque",
            city: "Homs",
            country: "Syria",
            era: "1912 CE · Ottoman-Mamluk Revival",
            url: wiki("Khalid_ibn_al-Walid_Mosque.jpg"),
            desc: "Striped ablaq stone minarets and silver-hued domes honoring the celebrated companion Khalid ibn al-Walid in Homs."
        },
        {
            id: "sy-khalid-courtyard",
            title: "Minarets of Khalid ibn al-Walid",
            city: "Homs",
            country: "Syria",
            era: "Syrian Ablaq Masonry",
            url: wiki("Mosque_Khalid_Bin_Al_Waleed_%D9%85%D8%B3%D8%AC%D8%AF_%D8%AE%D8%A7%D9%84%D8%AF_%D8%A8%D9%86_%D8%A7%D9%84%D9%88%D9%84%D9%8A%D8%AF_-_panoramio.jpg"),
            desc: "Alternating courses of white limestone and dark basalt framing the peaceful park courtyard of Homs."
        },

        // ==================== MORE TUNISIA, SINGAPORE & QATAR ====================
        {
            id: "tn-kairouan-east",
            title: "Eastern Buttresses of Kairouan",
            city: "Kairouan",
            country: "Tunisia",
            era: "9th Century Aghlabid",
            url: wiki("Eastern_side,_Great_Mosque_of_Kairouan,Tunisia.jpg"),
            desc: "Fortress-like ochre stone walls and carved scalloped portals lining the eastern flank of the Great Mosque."
        },
        {
            id: "tn-zaytuna-tower",
            title: "Minaret of Al-Zaytuna Mosque",
            city: "Tunis",
            country: "Tunisia",
            era: "Historic Medina of Tunis",
            url: wiki("Grand_Mosque,_Tunis,_Tunisia.JPG"),
            desc: "Carved sandstone square minaret rising above the covered souks of old Tunis."
        },
        {
            id: "sg-hajjah-fatimah",
            title: "Masjid Hajjah Fatimah",
            city: "Kampong Glam",
            country: "Singapore",
            era: "1846 CE · National Monument",
            url: wiki("Masjid_Hajjah_Fatimah.jpg"),
            desc: "Commissioned by philanthropist Hajjah Fatimah, combining Malay, Islamic, and classical proportions in serene white."
        },
        {
            id: "qa-ghuwayriyah",
            title: "Al Ghuwayriyah Desert Mosque",
            city: "Northern Qatar",
            country: "Qatar",
            era: "Traditional Gulf Architecture",
            url: wiki("Qatar,_Al_Ghuwayriyah_(3),_mosque.JPG"),
            desc: "Quiet whitewashed desert sanctuary with stepped roof parapets standing beneath wide Arabian skies."
        },

        // ==================== BAHRAIN (2) ====================
        {
            id: "bh-al-fateh",
            title: "Al Fateh Grand Mosque",
            city: "Manama",
            country: "Bahrain",
            era: "Completed 1988",
            url: wiki("Al_Fateh_Grand_Mosque.jpg"),
            desc: "Crowned by the world's largest fiberglass dome and finished in Italian marble and carved Indian teak."
        },
        {
            id: "bh-al-fateh-court",
            title: "Arches of Al Fateh Mosque",
            city: "Manama",
            country: "Bahrain",
            era: "Bahraini Kufic Craft",
            url: wiki("Grand_mosque_in_Bahrain.jpg"),
            desc: "Wide sunlit courtyard and twin minarets overlooking the coastal skyline of Manama."
        },

        // ==================== KUWAIT (1) ====================
        {
            id: "kw-grand-mosque",
            title: "Grand Mosque of Kuwait",
            city: "Kuwait City",
            country: "Kuwait",
            era: "Completed 1986",
            url: wiki("Grand_Mosque_Kuwait_detail.jpg"),
            desc: "Intricate carved gypsum latticework, Andalusian arches, and gilded calligraphy inside Kuwait's largest mosque."
        },

        // ==================== ALGERIA (3) ====================
        {
            id: "dz-ketchaoua",
            title: "Ketchaoua Mosque",
            city: "Casbah of Algiers",
            country: "Algeria",
            era: "17th Century · UNESCO Casbah",
            url: wiki("Ketchaoua_Mosque.jpg"),
            desc: "Standing at the foot of the historic Casbah steps, blending Moorish arches with Ottoman domes."
        },
        {
            id: "dz-ketchaoua-facade",
            title: "Twin Minarets of Ketchaoua",
            city: "Algiers",
            country: "Algeria",
            era: "Algiers Heritage",
            url: wiki("The_Ketchaoua_Mosque.jpg"),
            desc: "Grand marble stairway rising to the carved white facade and octagonal minarets of old Algiers."
        },
        {
            id: "dz-djamaa-djazair",
            title: "Djamaa El Djazair Prayer Hall",
            city: "Algiers",
            country: "Algeria",
            era: "Completed 2020",
            url: wiki("Djamaa_El_Djazair,_Algiers,_prayer_room.jpg"),
            desc: "Soaring octagonal marble pillars and geometric ceiling light wells inside Africa's largest mosque."
        },

        // ==================== IRAQ (2) ====================
        {
            id: "iq-samarra-spiral",
            title: "Malwiya Minaret of Samarra",
            city: "Samarra",
            country: "Iraq",
            era: "851 CE · Abbasid Caliphate",
            url: wiki("Great_Mosque_of_Samarra.jpg"),
            desc: "Fifty-two-meter baked-brick spiral cone built by Caliph al-Mutawakkil—an icon of Abbasid geometry."
        },
        {
            id: "iq-samarra-view",
            title: "Great Mosque of Samarra",
            city: "Samarra",
            country: "Iraq",
            era: "9th Century UNESCO Site",
            url: wiki("Great_Mosque_of_Samarra(IHP).jpg"),
            desc: "Monumental earthen walls and spiraling brick ramp rising above the Tigris plains of ancient Samarra."
        },

        // ==================== LEBANON (2) ====================
        {
            id: "lb-mohammad-amin",
            title: "Mohammad Al-Amin Mosque",
            city: "Beirut",
            country: "Lebanon",
            era: "Completed 2008",
            url: wiki("Mohammad_Al-Amin_Mosque_in_2026_02.jpg"),
            desc: "Ochre-gold Lebanese stone, four soaring minarets, and a deep blue dome anchoring Martyrs' Square in Beirut."
        },
        {
            id: "lb-beirut-dome",
            title: "Blue Dome of Beirut",
            city: "Beirut",
            country: "Lebanon",
            era: "Ottoman-Levantine Style",
            url: wiki("The_Mohammad_Al-Amin_Mosque_1.jpg"),
            desc: "Warm honey limestone galleries glowing beneath Beirut's unmistakable azure dome."
        },

        // ==================== CHINA (3) ====================
        {
            id: "cn-xian-view",
            title: "Great Mosque of Xi'an",
            city: "Xi'an, Shaanxi",
            country: "China",
            era: "Founded 742 CE · Tang & Ming",
            url: wiki("Great_Mosque_of_Xi%27an,_view.JPG"),
            desc: "Tranquil Chinese-Islamic courtyard pavilions and upturned tiled roofs aligned toward Makkah along the Silk Road."
        },
        {
            id: "cn-xian-calligraphy",
            title: "Carved Qur'anic Wall of Xi'an",
            city: "Xi'an, Shaanxi",
            country: "China",
            era: "Ming Timber Calligraphy",
            url: wiki("Great_Mosque_of_Xi%27an_-_wall_of_the_prayer_room.jpg"),
            desc: "Hand-carved wooden panels inscribing complete chapters of the Qur'an in flowing Arabic calligraphy."
        },
        {
            id: "cn-niujie",
            title: "Niujie Mosque",
            city: "Beijing",
            country: "China",
            era: "996 CE · Oldest in Beijing",
            url: wiki("Niujie_Mosque.jpg"),
            desc: "Vermilion lacquered timber columns and painted beams blending classical Chinese joinery with Islamic calligraphy."
        },

        // ==================== RUSSIA (2) ====================
        {
            id: "ru-kul-sharif",
            title: "Kul Sharif Mosque",
            city: "Kazan, Tatarstan",
            country: "Russia",
            era: "Completed 2005 · Kazan Kremlin",
            url: wiki("Qol%C5%9F%C3%A4rif_Mosque.JPG"),
            desc: "White limestone walls and luminous turquoise domes rising inside the historic UNESCO Kazan Kremlin."
        },
        {
            id: "ru-kul-sharif-towers",
            title: "Minarets of Kul Sharif",
            city: "Kazan, Tatarstan",
            country: "Russia",
            era: "Volga-Tatar Architecture",
            url: wiki("Kul_Sharif_Mosque_-_panoramio.jpg"),
            desc: "Four tall pointed minarets and tulip-shaped blue domes echoing medieval Volga-Bulgar heritage."
        },

        // ==================== UNITED KINGDOM (4) ====================
        {
            id: "uk-cambridge-front",
            title: "Cambridge Central Mosque",
            city: "Cambridge",
            country: "United Kingdom",
            era: "2019 · Marks Barfield Architects",
            url: wiki("Cambridge_Central_Mosque_front.jpg"),
            desc: "Europe's first eco-mosque, framed by an Islamic garden and intricate red-brick geometric facades."
        },
        {
            id: "uk-cambridge-hall",
            title: "Timber Trees of Cambridge Mosque",
            city: "Cambridge",
            country: "United Kingdom",
            era: "Sustainable Islamic Geometry",
            url: wiki("Cmglee_Cambridge_Mosque_hall_screen.jpg"),
            desc: "Curved sustainable spruce columns branching upward like a tranquil oasis of woven wooden trees."
        },
        {
            id: "uk-cambridge-canopy",
            title: "Octagonal Timber Vault",
            city: "Cambridge",
            country: "United Kingdom",
            era: "Contemporary Timber Craft",
            url: wiki("Cambridge_Central_Mosque_5.jpg"),
            desc: "Interlocking wooden latticework filtering natural skylight across the serene prayer hall."
        },
        {
            id: "uk-woking",
            title: "Shah Jahan Mosque",
            city: "Woking, Surrey",
            country: "United Kingdom",
            era: "1889 CE · First Purpose-Built UK Mosque",
            url: wiki("Shah_Jahan_Mosque_TQ0159_214.jpg"),
            desc: "Bath stone and turquoise-domed Indo-Saracenic landmark built in 1889—Britain's oldest purpose-built mosque."
        },
        // ==================== MORE BANGLADESH (+7 -> 32 TOTAL) ====================
        {
            id: "bd-lalbagh-mosque",
            title: "Lalbagh Fort Mosque",
            city: "Old Dhaka",
            country: "Bangladesh",
            era: "1678 CE · Prince Muhammad Azam",
            url: wiki("Lalbagh_Fort_Mosque.jpg"),
            desc: "Three-domed Mughal courtyard mosque framed by red brick walls and manicured gardens inside Lalbagh Fort."
        },
        {
            id: "bd-chawk-mosque",
            title: "Chawkbazar Shahi Masjid",
            city: "Old Dhaka",
            country: "Bangladesh",
            era: "1676 CE · Subahdar Shaista Khan",
            url: wiki("Chawk_Mosque.jpg"),
            desc: "Historic vaulted-terrace mosque at the heart of Old Dhaka's centuries-old Chawkbazar square."
        },
        {
            id: "bd-kartalab",
            title: "Kartalab Khan Mosque",
            city: "Begumbazar, Old Dhaka",
            country: "Bangladesh",
            era: "1704 CE · Murshid Quli Khan",
            url: wiki("Kartalab_Khan%27s_Mosque.jpg"),
            desc: "Five-domed Mughal mosque featuring a distinctive curved Bengali dochala side annex."
        },
        {
            id: "bd-shahbaz-khan",
            title: "Haji Khwaja Shahbaz Mosque",
            city: "Suhrawardy Udyan, Dhaka",
            country: "Bangladesh",
            era: "1679 CE · Mughal Era",
            url: wiki("Shahbaz_Khan_Mosque.jpg"),
            desc: "Three-domed terracotta-and-plaster sanctuary tucked beneath ancient rain trees near Dhaka University."
        },
        {
            id: "bd-musa-khan",
            title: "Musa Khan Mosque",
            city: "Dhaka",
            country: "Bangladesh",
            era: "Late 17th Century Mughal",
            url: wiki("Musa_Khan_Mosque.jpg"),
            desc: "Elevated vaulted-platform mosque built in the Shaista Khani style within the historic Dhaka campus."
        },
        {
            id: "bd-bibi-mariam",
            title: "Bibi Mariam Mosque",
            city: "Narayanganj",
            country: "Bangladesh",
            era: "c. 1680 CE · Shaista Khan",
            url: wiki("Bibi_Mariam_Mosque.jpg"),
            desc: "Graceful three-domed Mughal sanctuary standing within a walled garden enclosure in Hajiganj, Narayanganj."
        },
        {
            id: "bd-sylhet-eidgah",
            title: "Sylhet Shahi Eidgah",
            city: "Sylhet",
            country: "Bangladesh",
            era: "17th Century · Faujdar Farhad Khan",
            url: wiki("Shahi_Eidgah,_Sylhet.jpg"),
            desc: "Hilltop whitewashed Mughal prayer terrace overlooking the tea-green valleys of Sylhet."
        },

        // ==================== MORE SAUDI ARABIA (+9 -> 18 TOTAL) ====================
        {
            id: "sa-kaaba-night",
            title: "The Kaaba at Night",
            city: "Makkah",
            country: "Saudi Arabia",
            era: "Sacred Sanctuary",
            url: wiki("Kaaba_mirror_edit_jj.jpg"),
            desc: "Golden bands of calligraphic embroidery glowing softly across the Kiswah under the night sky of Makkah."
        },
        {
            id: "sa-nabawi-evening",
            title: "Evening Colonnades of Madinah",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Al-Masjid an-Nabawi",
            url: "https://images.pexels.com/photos/24284829/pexels-photo-24284829/free-photo-of-tombs-of-prophet-muhammad-and-caliphs-in-medina.jpeg?auto=compress&cs=tinysrgb&w=1000",
            desc: "Warm evening lanterns illuminating the serene walkways and domes of the Prophet's Mosque."
        },
        {
            id: "sa-nabawi-portal",
            title: "Ornamental Gate of Al-Masjid an-Nabawi",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Carved Cedar & Brass",
            url: wiki("Al-Masjid_AL-Nabawi_Door800x600x300.jpg"),
            desc: "Hand-cast bronze medallions and geometric woodcraft welcoming worshippers into Madinah's sanctuary."
        },
        {
            id: "sa-qiblatain",
            title: "Masjid Al-Qiblatain",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "2 AH (623 CE)",
            url: "https://scth.scene7.com/is/image/scth/masjid-al-qiblatain-in-almadinah:crop-1920x1080?defaultImage=masjid-al-qiblatain-in-almadinah&wid=1200&hei=675",
            desc: "The Mosque of the Two Qiblas, marking the historic moment prayer turned toward the Kaaba in Makkah."
        },
        {
            id: "sa-ghamama",
            title: "Masjid Al-Ghamama",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Ottoman Basalt Masonry",
            url: "https://welcomesaudi-media.s3.me-south-1.amazonaws.com/0000/1/2021/07/23/95-al-ghamama-mosque-madinah-madinah-province.jpg",
            desc: "Dark volcanic stone walls topped by bright white plaster domes just west of Masjid An-Nabawi."
        },
        {
            id: "sa-uhud",
            title: "Sayyid Al-Shuhada Mosque at Uhud",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Foot of Mount Uhud",
            url: "https://zamzam-blog.s3.eu-west-1.amazonaws.com/wp-content/uploads/2022/03/Mount-Uhud-Mosque.jpg",
            desc: "Standing peacefully before the terracotta slopes of Mount Uhud north of Madinah."
        },
        {
            id: "sa-umbrellas",
            title: "Shading Canopies of Madinah",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Contemporary Engineering",
            url: "https://media-cdn.tripadvisor.com/media/attractions-splice-spp-720x480/12/8e/4a/4c.jpg",
            desc: "Architectural canopies unfurling across the marble plaza to shelter worshippers in cool shade."
        },
        {
            id: "sa-lanterns",
            title: "Brass Lanterns of the Prayer Hall",
            city: "Madinah",
            country: "Saudi Arabia",
            era: "Sacred Craftsmanship",
            url: "https://images.unsplash.com/photo-1720746460525-f54127aaaff3?w=1000&auto=format&fit=crop&q=80",
            desc: "Warm illuminated brass fixtures hanging across the quiet stone colonnades of Madinah."
        },
        {
            id: "sa-al-rahmah",
            title: "Al-Rahmah Floating Mosque",
            city: "Jeddah",
            country: "Saudi Arabia",
            era: "1985 CE · Red Sea Coast",
            url: wiki("Al_Rahmah_Mosque.jpg"),
            desc: "White marble sanctuary built on stilts over the turquoise Red Sea, shimmering at high tide."
        },

        // ==================== MORE PALESTINE (+3 -> 7 TOTAL) ====================
        {
            id: "ps-aqsa-courtyard",
            title: "Al-Aqsa Sanctuary Plateau",
            city: "Al-Quds",
            country: "Palestine",
            era: "First Qibla of Islam",
            url: "https://lp-cms-production.imgix.net/2019-06/8ef1802ccf1a5fb8feae7933e1d68926-al-aqsa-mosque.jpg?w=1200&auto=format&q=80",
            desc: "Sweeping limestone plaza of Al-Aqsa framed by ancient olive trees and vaulted arcades."
        },
        {
            id: "ps-aqsa-facade",
            title: "Arched Facade of Al-Aqsa",
            city: "Al-Quds",
            country: "Palestine",
            era: "8th–11th Century",
            url: wiki("Al-Aqsa_Mosque_by_David_Shankbone.jpg"),
            desc: "Seven carved stone arches and cypress trees welcoming worshippers into the Qibli prayer hall."
        },
        {
            id: "ps-ibrahimi",
            title: "Ibrahimi Mosque",
            city: "Hebron (Al-Khalil)",
            country: "Palestine",
            era: "Ancient Stone Sanctuary",
            url: wiki("Ibrahimi_Mosque.jpg"),
            desc: "Monumental ashlar stone walls and slender twin minarets anchoring the historic heart of Hebron."
        },

        // ==================== MORE TURKEY (+6 -> 15 TOTAL) ====================
        {
            id: "tr-blue-courtyard",
            title: "Courtyard of the Blue Mosque",
            city: "Istanbul",
            country: "Turkey",
            era: "1616 CE · Sedefkâr Mehmed Agha",
            url: wiki("Blue_Mosque_Courtyard_qtl1.jpg"),
            desc: "Domed marble cloisters surrounding the hexagonal ablution fountain of Sultan Ahmed Mosque."
        },
        {
            id: "tr-sultanahmet-domes",
            title: "Six Minarets of Sultanahmet",
            city: "Istanbul",
            country: "Turkey",
            era: "Imperial Ottoman",
            url: wiki("Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg"),
            desc: "Symmetrical cascade of semi-domes and fluted pencil minarets against Istanbul's coastal sky."
        },
        {
            id: "tr-selimiye-dome",
            title: "Central Dome of Selimiye Mosque",
            city: "Edirne",
            country: "Turkey",
            era: "1575 CE · Mimar Sinan",
            url: wiki("Selimiye_Mosque,_Dome.jpg"),
            desc: "Radiant calligraphy and rhythmic Iznik motifs spanning Mimar Sinan's grandest octagonal vault."
        },
        {
            id: "tr-bursa-grand",
            title: "Ulu Cami (Grand Mosque of Bursa)",
            city: "Bursa",
            country: "Turkey",
            era: "1399 CE · Early Ottoman",
            url: wiki("Bursa_Grand_Mosque.jpg"),
            desc: "Twenty-domed hypostyle sanctuary famous for its indoor marble fountain and monumental wall calligraphy."
        },
        {
            id: "tr-green-bursa",
            title: "Yeşil Camii (Green Mosque)",
            city: "Bursa",
            country: "Turkey",
            era: "1421 CE · Mehmed I",
            url: wiki("Green_Mosque_Bursa.jpg"),
            desc: "Carved white marble portal opening into prayer chambers lined with turquoise and emerald tiles."
        },
        {
            id: "tr-eyup-sultan",
            title: "Eyüp Sultan Mosque",
            city: "Istanbul",
            country: "Turkey",
            era: "1458 CE · Golden Horn",
            url: wiki("Eyup_Sultan_Mosque.jpg"),
            desc: "Beloved tranquil courtyard shaded by centuries-old plane trees at the head of the Golden Horn."
        },

        // ==================== MORE PAKISTAN (+4 -> 10 TOTAL) ====================
        {
            id: "pk-badshahi-courtyard",
            title: "Grand Archway of Badshahi Mosque",
            city: "Lahore",
            country: "Pakistan",
            era: "1673 CE · Emperor Aurangzeb",
            url: wiki("Badshahi_Mosque_front_picture.jpg"),
            desc: "Monumental carved sandstone pishtaq framed with crisp white marble inlay overlooking Lahore's vast sahn."
        },
        {
            id: "pk-faisal-dusk",
            title: "Faisal Mosque Minarets at Dusk",
            city: "Islamabad",
            country: "Pakistan",
            era: "1986 CE · Modernist Landmark",
            url: wiki("Faisal_Mosque_Islamabad.jpg"),
            desc: "Four towering pencil minarets illuminated beneath the silhouette of the Margalla foothills."
        },
        {
            id: "pk-wazir-courtyard",
            title: "Courtyard of Wazir Khan Mosque",
            city: "Lahore",
            country: "Pakistan",
            era: "1635 CE · Mughal Lahore",
            url: wiki("Wazir_Khan_Mosque_Lahore.jpg"),
            desc: "Kaleidoscopic floral mosaic panels framing the sunken brick courtyard inside old Lahore."
        },
        {
            id: "pk-grand-jamia",
            title: "Grand Jamia Mosque",
            city: "Lahore",
            country: "Pakistan",
            era: "Completed 2014",
            url: wiki("Grand_Jamia_Mosque_Lahore.jpg"),
            desc: "Handcrafted Multani terracotta bricks and twenty-one glazed domes inspired by classical Mughal craft."
        },

        // ==================== MORE INDIA (+5 -> 14 TOTAL) ====================
        {
            id: "in-moti-agra",
            title: "Moti Masjid (Pearl Mosque)",
            city: "Agra",
            country: "India",
            era: "1654 CE · Shah Jahan",
            url: wiki("Moti_Masjid_Agra_Fort.jpg"),
            desc: "Pure veined white marble sanctuary glowing softly like a pearl inside the red walls of Agra Fort."
        },
        {
            id: "in-jamia-srinagar",
            title: "Jamia Masjid of Srinagar",
            city: "Srinagar, Kashmir",
            country: "India",
            era: "1402 CE · 370 Deodar Columns",
            url: wiki("Jamia_Masjid_Srinagar.jpg"),
            desc: "Peaceful Kashmiri pagoda-spired courtyard supported by 370 towering hand-hewn cedarwood pillars."
        },
        {
            id: "in-adina",
            title: "Adina Mosque",
            city: "Pandua, West Bengal",
            country: "India",
            era: "1373 CE · Bengal Sultanate",
            url: wiki("Adina_Mosque.jpg"),
            desc: "Once the largest mosque in the Indian subcontinent, celebrated for its vaulted brick barrel hall and carved stone mihrabs."
        },
        {
            id: "in-sidi-saiyyed",
            title: "Sidi Saiyyed Mosque",
            city: "Ahmedabad",
            country: "India",
            era: "1573 CE · Gujarat Sultanate",
            url: wiki("Sidi_Saiyyed_Mosque.jpg"),
            desc: "World-famous for its delicately pierced yellow-sandstone Tree of Life jali window screens."
        },
        {
            id: "in-nakhoda",
            title: "Nakhoda Masjid",
            city: "Kolkata",
            country: "India",
            era: "1926 CE · Indo-Saracenic",
            url: wiki("Nakhoda_Masjid_Kolkata.jpg"),
            desc: "Red sandstone gateway modeled after Akbar's Sikandra, crowned with three domes and twenty-five mini-minarets."
        },

        // ==================== MORE EGYPT (+4 -> 9 TOTAL) ====================
        {
            id: "eg-amr-ibn-al-as",
            title: "Mosque of Amr ibn al-As",
            city: "Fustat, Cairo",
            country: "Egypt",
            era: "641 CE · First Mosque in Africa",
            url: wiki("Mosque_of_Amr_ibn_al-As.jpg"),
            desc: "Spacious sunlit courtyard and forests of antique marble columns marking the birthplace of Islamic Cairo."
        },
        {
            id: "eg-al-hakim",
            title: "Al-Hakim Mosque",
            city: "Al-Muizz Street, Cairo",
            country: "Egypt",
            era: "1013 CE · Fatimid Caliphate",
            url: wiki("Al-Hakim_Mosque_Cairo.jpg"),
            desc: "Monumental stone minarets and gleaming white courtyard lining Cairo's historic Fatimid thoroughfare."
        },
        {
            id: "eg-al-rifai",
            title: "Al-Rifa'i Mosque",
            city: "Cairo",
            country: "Egypt",
            era: "1912 CE · Neo-Mamluk",
            url: wiki("Al-Rifa%27i_Mosque.jpg"),
            desc: "Standing opposite Sultan Hassan with towering carved limestone portals and gilded wood ceilings."
        },
        {
            id: "eg-qalawun",
            title: "Qalawun Complex",
            city: "Cairo",
            country: "Egypt",
            era: "1285 CE · Bahri Mamluk",
            url: wiki("Qalawun_Complex.jpg"),
            desc: "Fine striped ablaq marble, stained-glass oculi, and a tiered stone minaret along Al-Muizz Street."
        },

        // ==================== MORE MOROCCO (+3 -> 10 TOTAL) ====================
        {
            id: "ma-ben-youssef",
            title: "Ben Youssef Madrasa Courtyard",
            city: "Marrakech",
            country: "Morocco",
            era: "1565 CE · Saadian Dynasty",
            url: wiki("Ben_Youssef_Madrasa_Marrakech.jpg"),
            desc: "Mirror-still marble reflecting pool surrounded by carved cedarwood balconies and lace-like stucco."
        },
        {
            id: "ma-bou-inania",
            title: "Bou Inania Madrasa",
            city: "Fez",
            country: "Morocco",
            era: "1356 CE · Marinid Era",
            url: wiki("Bou_Inania_Madrasa_Fez.jpg"),
            desc: "Masterpiece of Moroccan zellij mosaic, carved gypsum, and an emerald-tiled minaret in old Fez."
        },
        {
            id: "ma-chefchaouen",
            title: "Grand Mosque of Chefchaouen",
            city: "Chefchaouen",
            country: "Morocco",
            era: "15th Century · Rif Mountains",
            url: wiki("Chefchaouen_Grand_Mosque.jpg"),
            desc: "Rare octagonal terracotta-and-white minaret overlooking the peaceful blue-washed plaza of Chefchaouen."
        },

        // ==================== MORE MALAYSIA (+4 -> 12 TOTAL) ====================
        {
            id: "my-crystal",
            title: "Crystal Mosque (Masjid Kristal)",
            city: "Kuala Terengganu",
            country: "Malaysia",
            era: "2008 CE · Glass & Steel",
            url: wiki("Crystal_Mosque_Kuala_Terengganu.jpg"),
            desc: "Sleek domes of smoked glass and steel shimmering along the edge of the Terengganu River."
        },
        {
            id: "my-shah-alam",
            title: "Sultan Salahuddin Abdul Aziz Mosque",
            city: "Shah Alam, Selangor",
            country: "Malaysia",
            era: "1988 CE · Blue Mosque",
            url: wiki("Sultan_Salahuddin_Abdul_Aziz_Mosque.jpg"),
            desc: "Enormous cobalt-and-silver aluminum dome encircled by four soaring minarets and peaceful lakeside gardens."
        },
        {
            id: "my-kapitan-keling",
            title: "Kapitan Keling Mosque",
            city: "George Town, Penang",
            country: "Malaysia",
            era: "1801 CE · UNESCO Penang",
            url: wiki("Masjid_Kapitan_Keling.jpg"),
            desc: "Ochre domes and airy whitewashed Mughal arches standing at the heritage crossroads of Penang."
        },
        {
            id: "my-kota-kinabalu",
            title: "Kota Kinabalu City Mosque",
            city: "Sabah, Borneo",
            country: "Malaysia",
            era: "Completed 2000",
            url: wiki("Kota_Kinabalu_City_Mosque.jpg"),
            desc: "Blue-and-gold domes reflected across a tranquil man-made lagoon inspired by Al-Masjid an-Nabawi."
        },

        // ==================== MORE INDONESIA (+3 -> 8 TOTAL) ====================
        {
            id: "id-central-java",
            title: "Great Mosque of Central Java",
            city: "Semarang",
            country: "Indonesia",
            era: "Completed 2006",
            url: wiki("Masjid_Agung_Jawa_Tengah.jpg"),
            desc: "Blend of Javanese joglo roof architecture, Roman-style colonnades, and six Madinah-inspired hydraulic umbrellas."
        },
        {
            id: "id-al-akbar",
            title: "Al-Akbar National Mosque",
            city: "Surabaya, East Java",
            country: "Indonesia",
            era: "Completed 2000",
            url: wiki("Masjid_Al-Akbar_Surabaya.jpg"),
            desc: "Distinctive towering blue-and-emerald scalloped dome rising above East Java's skyline."
        },
        {
            id: "id-west-sumatra",
            title: "Grand Mosque of West Sumatra",
            city: "Padang",
            country: "Indonesia",
            era: "2014 · Aga Khan Award Winner",
            url: wiki("Masjid_Raya_Sumatera_Barat.jpg"),
            desc: "Dramatic four-cornered sweeping roof echoing traditional Minangkabau vernacular lines and the spread cloth of Makkah."
        },

        // ==================== MORE SPAIN & UZBEKISTAN (+5) ====================
        {
            id: "es-cordoba-mihrab",
            title: "Golden Mosaic Mihrab of Córdoba",
            city: "Córdoba",
            country: "Spain",
            era: "965 CE · Caliph Al-Hakam II",
            url: wiki("Mihrab_of_Cordoba.jpg"),
            desc: "Shimmering gold and cobalt glass tesserae framing the horseshoe prayer niche in classical Kufic script."
        },
        {
            id: "es-alhambra-lions",
            title: "Courtyard of the Lions",
            city: "Granada",
            country: "Spain",
            era: "14th Century Nasrid",
            url: wiki("Court_of_the_Lions_Alhambra.jpg"),
            desc: "124 slender marble columns supporting honeycomb muqarnas pavilions around a serene alabaster fountain."
        },
        {
            id: "es-giralda",
            title: "Almohad Minaret of Seville",
            city: "Seville",
            country: "Spain",
            era: "1198 CE · Sister of Koutoubia",
            url: wiki("Giralda_de_Sevilla.jpg"),
            desc: "Carved brick sebka diamond latticework rising high above historic Seville."
        },
        {
            id: "uz-gur-e-amir",
            title: "Gur-e-Amir Turquoise Dome",
            city: "Samarkand",
            country: "Uzbekistan",
            era: "1404 CE · Timurid Prototype",
            url: wiki("Gur-e_Amir_Samarkand.jpg"),
            desc: "Fluted azure-and-gold ribbed dome that inspired generations of Timurid and Mughal masterpieces."
        },
        {
            id: "uz-chor-minor",
            title: "Chor Minor",
            city: "Bukhara",
            country: "Uzbekistan",
            era: "1807 CE · Four Minarets",
            url: wiki("Chor_Minor_Bukhara.jpg"),
            desc: "Charming four-towered gatehouse capped with bright turquoise cupolas tucked inside Bukhara's old lanes."
        },

        // ==================== MALI (3) ====================
        {
            id: "ml-djenne",
            title: "Great Mosque of Djenné",
            city: "Djenné",
            country: "Mali",
            era: "1907 CE · UNESCO Heritage",
            url: wiki("Great_Mosque_of_Djenn%C3%A9_1.jpg"),
            desc: "World's largest adobe mudbrick sanctuary, sculpted with palm-timber toron beams and three earthen towers."
        },
        {
            id: "ml-djinguereber",
            title: "Djinguereber Mosque",
            city: "Timbuktu",
            country: "Mali",
            era: "1327 CE · Mansa Musa",
            url: wiki("Djinguereber_Mosque.jpg"),
            desc: "Ancient earthen sanctuary built during the golden age of the Mali Empire with three inner courtyards."
        },
        {
            id: "ml-sankore",
            title: "Sankoré Mosque",
            city: "Timbuktu",
            country: "Mali",
            era: "14th–15th Century Scholarship",
            url: wiki("Sankore_Mosque.jpg"),
            desc: "Pyramidal mudbrick minaret of Timbuktu's legendary medieval university and manuscript center."
        },

        // ==================== KAZAKHSTAN (2) ====================
        {
            id: "kz-hazret-sultan",
            title: "Hazret Sultan Mosque",
            city: "Astana",
            country: "Kazakhstan",
            era: "Completed 2012",
            url: wiki("Hazret_Sultan_Mosque.jpg"),
            desc: "Luminous white marble domes etched with traditional Kazakh ornamental motifs beside the Ishim River."
        },
        {
            id: "kz-nur-astana",
            title: "Nur-Astana Mosque",
            city: "Astana",
            country: "Kazakhstan",
            era: "Completed 2008",
            url: wiki("Nur-Astana_Mosque.jpg"),
            desc: "Golden-domed white sanctuary with four 63-meter minarets welcoming worshippers across the Kazakh steppe."
        },

        // ==================== AZERBAIJAN (3) ====================
        {
            id: "az-heydar",
            title: "Heydar Mosque",
            city: "Baku",
            country: "Azerbaijan",
            era: "Completed 2014",
            url: wiki("Heydar_Mosque.jpg"),
            desc: "Finely chiseled Shirvan-Absheron limestone facades and four towering minarets overlooking Baku."
        },
        {
            id: "az-taza-pir",
            title: "Taza Pir Mosque",
            city: "Baku",
            country: "Azerbaijan",
            era: "1914 CE · Oriental Revival",
            url: wiki("Taza_Pir_Mosque.jpg"),
            desc: "Warm honey limestone masonry crowned with golden calligraphic bands in the historic center of Baku."
        },
        {
            id: "az-shamakhi",
            title: "Juma Mosque of Shamakhi",
            city: "Shamakhi",
            country: "Azerbaijan",
            era: "743 CE · Caucasus Heritage",
            url: wiki("Juma_Mosque_Shamakhi.jpg"),
            desc: "Mountain-framed triple-domed sanctuary standing on the site of the Caucasus's earliest Friday mosque."
        },

        // ==================== ALBANIA (2) ====================
        {
            id: "al-ethem-bey",
            title: "Et'hem Bey Mosque",
            city: "Tirana",
            country: "Albania",
            era: "1821 CE · Ottoman Frescoes",
            url: wiki("Et%27hem_Bey_Mosque_Tirana.jpg"),
            desc: "Intimate stone sanctuary famed for its delicate painted nature frescoes beneath the arched portico."
        },
        {
            id: "al-lead-shkoder",
            title: "Lead Mosque (Xhamia e Plumbit)",
            city: "Shkodër",
            country: "Albania",
            era: "1773 CE · Mehmed Pasha Bushati",
            url: wiki("Lead_Mosque_Shkoder.jpg"),
            desc: "Eighteen lead-clad stone domes resting quietly below the medieval hillside fortress of Rozafa."
        },

        // ==================== SENEGAL (2) ====================
        {
            id: "sn-touba",
            title: "Great Mosque of Touba",
            city: "Touba",
            country: "Senegal",
            era: "Completed 1963",
            url: wiki("Great_Mosque_of_Touba.jpg"),
            desc: "Five emerald domes and the soaring Lamp Fall central minaret anchoring West Africa's spiritual landmark."
        },
        {
            id: "sn-divinity-dakar",
            title: "Mosque of the Divinity",
            city: "Ouakam, Dakar",
            country: "Senegal",
            era: "1997 CE · Atlantic Cliffside",
            url: wiki("Mosque_of_the_Divinity_Dakar.jpg"),
            desc: "Twin white minarets and golden domes perched dramatically above the crashing Atlantic waves of Dakar."
        },

        // ==================== YEMEN (2) ====================
        {
            id: "ye-al-saleh",
            title: "Al-Saleh Mosque",
            city: "Sana'a",
            country: "Yemen",
            era: "Completed 2008",
            url: wiki("Al_Saleh_Mosque_Sanaa.jpg"),
            desc: "Rich Yemeni black-basalt and ochre limestone carvings crowned by six towering minarets in Sana'a."
        },
        {
            id: "ye-great-sanaa",
            title: "Great Mosque of Sana'a",
            city: "Old City of Sana'a",
            country: "Yemen",
            era: "7th Century · Early Islam",
            url: wiki("Great_Mosque_of_Sanaa.jpg"),
            desc: "One of the oldest mosques in the Muslim world, famed for its coffered painted wooden ceilings and open courtyard."
        }
    ];

    // Interleave across countries so every "Load More" batch stays geographically diverse
    const countriesList = Object.keys(COUNTRY_META);
    const interleave = () => {
        const buckets = countriesList.map((c) => RAW_PHOTOS.filter((p) => p.country === c));
        const out = [];
        let more = true;
        while (more) {
            more = false;
            for (const b of buckets) {
                if (b.length) { out.push(b.shift()); more = true; }
            }
        }
        return out;
    };
    const PHOTOS = interleave();

    /* ======================================================================
       2. STATE, PAGINATION & SAVED PERSISTENCE
       ====================================================================== */
    const PAGE_SIZE = 12;
    let savedIds = [];
    try { savedIds = JSON.parse(localStorage.getItem("riwaqSaved") || "[]"); } catch { savedIds = []; }

    let activeView = "explore";
    let activeCountry = "All";
    let searchQuery = "";
    let visibleLimit = PAGE_SIZE;
    let filteredPhotos = [...PHOTOS];
    let activeModalList = [];
    let activeModalIndex = 0;
    let lastRandomId = null;

    const isSaved = (id) => savedIds.includes(id);
    const persistSaved = () => {
        localStorage.setItem("riwaqSaved", JSON.stringify(savedIds));
        const badge = document.getElementById("savedBadge");
        badge.textContent = savedIds.length;
        badge.classList.toggle("hidden", savedIds.length === 0);
    };

    const toggleSave = (photo) => {
        if (isSaved(photo.id)) {
            savedIds = savedIds.filter((x) => x !== photo.id);
            showToast(`Removed “${photo.title}” from Saved`);
        } else {
            savedIds.unshift(photo.id);
            showToast(`Saved “${photo.title}”`);
        }
        persistSaved();
        syncSaveDom(photo.id);
        if (activeView === "saved") renderSavedView();
    };

    /* ======================================================================
       3. ZERO-GLITCH DAY / NIGHT MODE & HIJRI CALENDAR
       ====================================================================== */
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    const applyTheme = (mode) => {
        document.documentElement.setAttribute("data-theme", mode);
        localStorage.setItem("riwaqTheme", mode);
        const isNight = mode === "night";
        themeIcon.className = isNight ? "fa-regular fa-sun" : "fa-regular fa-moon";
        if (metaTheme) metaTheme.setAttribute("content", isNight ? "#0b1110" : "#f5f0e6");
    };
    const initTheme = localStorage.getItem("riwaqTheme") || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day");
    applyTheme(initTheme);

    /* ======================================================================
       3B. DIVE-THROUGH ARCH ENTRY PORTAL
       ====================================================================== */
    const entryGate = document.getElementById("entryGate");
    const enterSiteBtn = document.getElementById("enterSiteBtn");

    const openEntryGate = () => {
        if (!entryGate || entryGate.classList.contains("opening")) return;
        entryGate.classList.add("opening");
        document.body.classList.add("gate-entering");
        document.body.classList.remove("gate-locked");

        setTimeout(() => {
            entryGate.classList.add("gate-done");
            entryGate.setAttribute("aria-hidden", "true");
            // Remove transform transition class so sticky header & fixed elements behave natively
            document.body.classList.remove("gate-entering");
        }, 940);
    };

    if (enterSiteBtn) {
        enterSiteBtn.addEventListener("click", openEntryGate);
        enterSiteBtn.focus({ preventScroll: true });
    }
    themeToggle.addEventListener("click", () => {
        applyTheme(document.documentElement.getAttribute("data-theme") === "day" ? "night" : "day");
    });

    const populateHijri = () => {
        const now = new Date();
        const greg = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        let hijri = "Hijri Calendar";
        try {
            hijri = new Intl.DateTimeFormat("en-TN-u-ca-islamic", {
                day: "numeric", month: "long", year: "numeric"
            }).format(now);
            if (!/AH|H/i.test(hijri)) hijri += " AH";
        } catch { /* fallback kept */ }
        document.getElementById("hijriPrimary").textContent = hijri;
        document.getElementById("hijriSecondary").textContent = greg;
        document.getElementById("footerHijriChip").textContent = hijri;
    };
    populateHijri();

    /* ======================================================================
       4. COUNTRY RIBBON, FOOTER CHIPS & ARCHED COUNTRIES DIRECTORY
       ====================================================================== */
    const countryRail = document.getElementById("countryRail");
    const countryRibbon = document.getElementById("countryRibbon");
    const countriesGrid = document.getElementById("countriesGrid");

    const buildCountryRail = () => {
        countryRail.innerHTML = "";
        ["All", ...countriesList].forEach((c) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `country-chip${c === activeCountry ? " active" : ""}`;
            btn.dataset.country = c;
            btn.setAttribute("role", "tab");
            btn.setAttribute("aria-selected", String(c === activeCountry));
            btn.textContent = c;
            btn.addEventListener("click", () => selectCountry(c));
            countryRail.appendChild(btn);
        });
    };

    const buildFooterCountries = () => {
        const box = document.getElementById("footerCountryLinks");
        const list = ["Bangladesh", "Saudi Arabia", "Palestine", "Turkey", "Pakistan", "India", "Malaysia", "Morocco", "Uzbekistan", "Egypt", "Tunisia", "Spain"];
        box.innerHTML = "";
        list.forEach((c) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "foot-country-btn";
            btn.textContent = c;
            btn.addEventListener("click", () => selectCountry(c));
            box.appendChild(btn);
        });
    };

    const buildCountriesDirectory = () => {
        countriesGrid.innerHTML = "";
        countriesList.forEach((country) => {
            const meta = COUNTRY_META[country];
            const items = RAW_PHOTOS.filter((p) => p.country === country);
            const cities = [...new Set(items.map((p) => p.city))].slice(0, 2).join(" · ");

            const card = document.createElement("article");
            card.className = "country-portal";
            card.innerHTML = `
                <div class="country-portal-inner">
                    <img src="${meta.cover}" alt="${esc(country)}" loading="lazy">
                    <div class="country-portal-scrim">
                        <h3>${esc(country)}</h3>
                        <span>${esc(cities)}</span>
                    </div>
                </div>
            `;
            card.querySelector("img").onerror = (e) => healBrokenImage(e.target, items[0] || { title: country, city: "" });
            card.addEventListener("click", () => selectCountry(country));
            countriesGrid.appendChild(card);
        });
    };

    /* ======================================================================
       5. CLEAN RECTANGULAR MASONRY + PROGRESSIVE "LOAD MORE"
       ====================================================================== */
    const photoGrid = document.getElementById("photoGrid");
    const savedGrid = document.getElementById("savedGrid");
    const loadMoreWrap = document.getElementById("loadMoreWrap");
    const loadMoreBtn = document.getElementById("loadMoreBtn");

    const getColCount = () => (window.innerWidth <= 640 ? 1 : window.innerWidth <= 900 ? 2 : 3);

    const createTile = (photo, sourceList) => {
        const saved = isSaved(photo.id);
        const tile = document.createElement("figure");
        tile.className = "photo-tile";
        tile.innerHTML = `
            <img src="${photo.url}" alt="${esc(photo.title)}, ${esc(photo.city)}" loading="lazy">
            <figcaption class="photo-overlay">
                <div class="overlay-top">
                    <span class="country-tag">${esc(photo.country)}</span>
                    <button type="button" class="tile-btn tile-save-btn${saved ? " saved" : ""}" data-save-id="${photo.id}" aria-label="Save photo">
                        <i class="${saved ? "fa-solid" : "fa-regular"} fa-bookmark"></i>
                    </button>
                </div>
                <div class="overlay-bottom">
                    <div class="tile-caption">
                        <strong>${esc(photo.title)}</strong>
                        <span>${esc(photo.city)} · ${esc(photo.era)}</span>
                    </div>
                    <div class="tile-action-pair">
                        <button type="button" class="tile-btn tile-pc-btn" title="Create Postcard" aria-label="Create postcard">
                            <i class="fa-regular fa-id-card"></i>
                        </button>
                        <button type="button" class="tile-btn tile-dl-btn" title="Download" aria-label="Download photo">
                            <i class="fa-solid fa-arrow-down"></i>
                        </button>
                    </div>
                </div>
            </figcaption>
        `;
        tile.querySelector("img").onerror = (e) => healBrokenImage(e.target, photo);

        tile.addEventListener("click", (e) => {
            if (e.target.closest(".tile-save-btn") || e.target.closest(".tile-dl-btn") || e.target.closest(".tile-pc-btn")) return;
            openPhotoModal(photo.id, sourceList);
        });
        tile.querySelector(".tile-save-btn").addEventListener("click", (e) => { e.stopPropagation(); toggleSave(photo); });
        tile.querySelector(".tile-pc-btn").addEventListener("click", (e) => { e.stopPropagation(); openPostcardStudio(photo); });
        tile.querySelector(".tile-dl-btn").addEventListener("click", (e) => { e.stopPropagation(); downloadPhoto(photo); });
        return tile;
    };

    const renderMasonry = (containerEl, itemsToShow, modalSource) => {
        const nCols = getColCount();
        containerEl.innerHTML = "";
        const cols = [];
        for (let i = 0; i < nCols; i++) {
            const col = document.createElement("div");
            col.className = "masonry-col";
            containerEl.appendChild(col);
            cols.push(col);
        }
        itemsToShow.forEach((photo, idx) => cols[idx % nCols].appendChild(createTile(photo, modalSource)));
    };

    const syncSaveDom = (photoId) => {
        const saved = isSaved(photoId);
        document.querySelectorAll(`.tile-save-btn[data-save-id="${photoId}"]`).forEach((btn) => {
            btn.classList.toggle("saved", saved);
            btn.querySelector("i").className = `${saved ? "fa-solid" : "fa-regular"} fa-bookmark`;
        });
        if (activeModalList[activeModalIndex]?.id === photoId) syncModalSaveBtn(photoId);
    };

    /* ======================================================================
       6. EXPLORE, FILTERING & SURPRISE ME
       ====================================================================== */
    const exploreView = document.getElementById("exploreView");
    const countriesView = document.getElementById("countriesView");
    const savedView = document.getElementById("savedView");
    const heroSection = document.getElementById("heroSection");
    const contextBanner = document.getElementById("contextBanner");
    const contextEyebrow = document.getElementById("contextEyebrow");
    const contextTitle = document.getElementById("contextTitle");
    const contextDesc = document.getElementById("contextDesc");
    const galleryBar = document.getElementById("galleryBar");
    const emptySearchBox = document.getElementById("emptySearchBox");
    const searchInput = document.getElementById("searchInput");
    const clearSearchBtn = document.getElementById("clearSearchBtn");

    const renderExplore = () => {
        const q = searchQuery.trim().toLowerCase();
        filteredPhotos = PHOTOS.filter((p) => {
            const matchC = activeCountry === "All" || p.country === activeCountry;
            const hay = `${p.title} ${p.city} ${p.country} ${p.era} ${p.desc}`.toLowerCase();
            return matchC && (!q || hay.includes(q));
        });

        const isHome = activeCountry === "All" && !q;
        heroSection.classList.toggle("hidden", !isHome);
        galleryBar.classList.toggle("hidden", !isHome);
        contextBanner.classList.toggle("hidden", isHome);

        if (!isHome) {
            if (q) {
                contextEyebrow.textContent = "Search Results";
                contextTitle.textContent = `“${searchQuery.trim()}”`;
                contextDesc.textContent = activeCountry === "All"
                    ? "Matching sanctuaries and landmarks across the Riwaq gallery."
                    : `Showing matches within ${activeCountry}.`;
            } else {
                contextEyebrow.textContent = "Country Collection";
                contextTitle.textContent = activeCountry;
                contextDesc.textContent = COUNTRY_META[activeCountry]?.desc || "";
            }
        }

        const shown = filteredPhotos.slice(0, visibleLimit);
        emptySearchBox.classList.toggle("hidden", filteredPhotos.length > 0);
        photoGrid.classList.toggle("hidden", filteredPhotos.length === 0);
        if (filteredPhotos.length > 0) renderMasonry(photoGrid, shown, filteredPhotos);

        const hasMore = shown.length < filteredPhotos.length;
        loadMoreWrap.classList.toggle("hidden", !hasMore);

        countryRail.querySelectorAll(".country-chip").forEach((chip) => {
            const act = chip.dataset.country === activeCountry;
            chip.classList.toggle("active", act);
            chip.setAttribute("aria-selected", String(act));
        });
    };

    loadMoreBtn.addEventListener("click", () => {
        visibleLimit += PAGE_SIZE;
        renderExplore();
    });

    const openRandomSanctuary = () => {
        const pool = RAW_PHOTOS.length > 1
            ? RAW_PHOTOS.filter((p) => p.id !== lastRandomId)
            : RAW_PHOTOS;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        lastRandomId = pick.id;
        openPhotoModal(pick.id, PHOTOS);
        showToast(`Discovered: ${pick.title} · ${pick.country}`);
    };

    const renderSavedView = () => {
        const list = savedIds.map((id) => RAW_PHOTOS.find((p) => p.id === id)).filter(Boolean);
        document.getElementById("clearSavedBtn").classList.toggle("hidden", list.length === 0);
        document.getElementById("emptySavedBox").classList.toggle("hidden", list.length > 0);
        savedGrid.classList.toggle("hidden", list.length === 0);
        if (list.length > 0) renderMasonry(savedGrid, list, list);
    };

    const switchView = (view) => {
        activeView = view;
        exploreView.classList.toggle("hidden", view !== "explore");
        countriesView.classList.toggle("hidden", view !== "countries");
        savedView.classList.toggle("hidden", view !== "saved");
        countryRibbon.classList.toggle("hidden", view !== "explore");
        document.querySelectorAll(".nav-link").forEach((b) => b.classList.toggle("active", b.dataset.view === view));

        if (view === "explore") renderExplore();
        if (view === "countries") buildCountriesDirectory();
        if (view === "saved") renderSavedView();
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    function selectCountry(country) {
        activeCountry = country;
        visibleLimit = PAGE_SIZE;
        switchView("explore");
        const activeChip = countryRail.querySelector(`.country-chip[data-country="${CSS.escape(country)}"]`);
        activeChip?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }

    const resetHome = () => {
        activeCountry = "All";
        searchQuery = "";
        visibleLimit = PAGE_SIZE;
        searchInput.value = "";
        clearSearchBtn.classList.add("hidden");
        switchView("explore");
    };

    // Navigation & Triggers
    document.getElementById("brandLogo").addEventListener("click", (e) => { e.preventDefault(); resetHome(); });
    document.getElementById("navExplore").addEventListener("click", () => switchView("explore"));
    document.getElementById("navCountries").addEventListener("click", () => switchView("countries"));
    document.getElementById("navSaved").addEventListener("click", () => switchView("saved"));
    document.getElementById("heroBrowseCountries").addEventListener("click", () => switchView("countries"));
    document.getElementById("headerSurpriseBtn").addEventListener("click", openRandomSanctuary);
    document.getElementById("heroSurpriseBtn").addEventListener("click", openRandomSanctuary);
    document.getElementById("toolbarCountriesBtn").addEventListener("click", () => switchView("countries"));
    document.getElementById("backToAllBtn").addEventListener("click", resetHome);
    document.getElementById("resetEmptyBtn").addEventListener("click", resetHome);
    document.getElementById("savedExploreBtn").addEventListener("click", resetHome);
    document.getElementById("footGallery").addEventListener("click", resetHome);
    document.getElementById("footCountries").addEventListener("click", () => switchView("countries"));
    document.getElementById("footSaved").addEventListener("click", () => switchView("saved"));

    document.querySelectorAll(".arch-window").forEach((w) => {
        w.addEventListener("click", () => selectCountry(w.dataset.jumpCountry));
    });

    document.getElementById("clearSavedBtn").addEventListener("click", () => {
        savedIds = [];
        persistSaved();
        renderSavedView();
        showToast("Cleared saved photographs");
    });

    searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        visibleLimit = PAGE_SIZE;
        clearSearchBtn.classList.toggle("hidden", !searchQuery);
        if (activeView !== "explore") switchView("explore");
        else renderExplore();
    });
    clearSearchBtn.addEventListener("click", () => {
        searchQuery = "";
        searchInput.value = "";
        visibleLimit = PAGE_SIZE;
        clearSearchBtn.classList.add("hidden");
        renderExplore();
    });

    // Floating Back to Top Button
    const backToTopBtn = document.getElementById("backToTopBtn");
    window.addEventListener("scroll", () => {
        backToTopBtn.classList.toggle("show", window.scrollY > 360);
    }, { passive: true });
    backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    /* ======================================================================
       7. PHOTO LIGHTBOX, CORS-SAFE WIKIMEDIA RESOLVER & DOWNLOAD
       ====================================================================== */
    const photoModal = document.getElementById("photoModal");
    const sheetStage = document.getElementById("sheetStage");
    const modalImg = document.getElementById("modalImg");
    const modalTitle = document.getElementById("modalTitle");
    const modalLocation = document.getElementById("modalLocation");
    const modalDesc = document.getElementById("modalDesc");
    const modalCountry = document.getElementById("modalCountry");
    const modalEra = document.getElementById("modalEra");
    const modalSourceLink = document.getElementById("modalSourceLink");
    const modalSaveBtn = document.getElementById("modalSaveBtn");
    const modalSaveIcon = document.getElementById("modalSaveIcon");
    const modalSaveText = document.getElementById("modalSaveText");
    const modalRelatedHeading = document.getElementById("modalRelatedHeading");
    const modalRelatedStrip = document.getElementById("modalRelatedStrip");

    // Resolves Wikimedia Special:FilePath -> direct upload.wikimedia.org URL with CORS support
    const corsUrlCache = new Map();
    async function resolveCorsImageUrl(url, width = 1400) {
        if (corsUrlCache.has(url)) return corsUrlCache.get(url);
        const match = url.match(/Special:FilePath\/([^?]+)/);
        if (!match) return url;
        try {
            const filename = decodeURIComponent(match[1]);
            const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=File:${encodeURIComponent(filename)}&prop=imageinfo&iiprop=url&iiurlwidth=${width}&format=json&origin=*`;
            const res = await fetch(apiUrl);
            if (!res.ok) return url;
            const data = await res.json();
            const pages = data?.query?.pages;
            const firstPage = pages ? Object.values(pages)[0] : null;
            const info = firstPage?.imageinfo?.[0];
            const direct = info?.thumburl || info?.url || url;
            corsUrlCache.set(url, direct);
            return direct;
        } catch {
            return url;
        }
    }

    const syncModalSaveBtn = (id) => {
        const s = isSaved(id);
        modalSaveBtn.classList.toggle("saved", s);
        modalSaveIcon.className = `${s ? "fa-solid" : "fa-regular"} fa-bookmark`;
        modalSaveText.textContent = s ? "Saved" : "Save";
    };

    const renderModal = () => {
        const photo = activeModalList[activeModalIndex];
        if (!photo) return;
        sheetStage.classList.remove("zoomed");
        modalImg.src = photo.url;
        modalImg.alt = photo.title;
        modalImg.dataset.healedAttempted = "";
        modalImg.onerror = () => healBrokenImage(modalImg, photo);

        modalTitle.textContent = photo.title;
        modalLocation.textContent = `${photo.city}, ${photo.country}`;
        modalDesc.textContent = photo.desc;
        modalCountry.textContent = photo.country;
        modalEra.textContent = photo.era;
        modalSourceLink.href = photo.url;
        syncModalSaveBtn(photo.id);

        let related = RAW_PHOTOS.filter((p) => p.country === photo.country && p.id !== photo.id);
        if (related.length < 4) {
            related = [...related, ...PHOTOS.filter((p) => p.country !== photo.country).slice(0, 4 - related.length)];
        } else {
            related = related.slice(0, 4);
        }

        modalRelatedHeading.textContent = `More from ${photo.country}`;
        modalRelatedStrip.innerHTML = "";
        related.forEach((rp) => {
            const d = document.createElement("div");
            d.className = "related-thumb";
            d.title = `${rp.title} · ${rp.city}`;
            d.innerHTML = `<img src="${rp.url}" alt="${esc(rp.title)}" loading="lazy">`;
            d.querySelector("img").onerror = (e) => healBrokenImage(e.target, rp);
            d.addEventListener("click", () => {
                openPhotoModal(rp.id, RAW_PHOTOS);
                photoModal.scrollTo({ top: 0, behavior: "smooth" });
            });
            modalRelatedStrip.appendChild(d);
        });
    };

    function openPhotoModal(photoId, sourceList) {
        activeModalList = sourceList && sourceList.length ? sourceList : PHOTOS;
        const idx = activeModalList.findIndex((p) => p.id === photoId);
        activeModalIndex = idx >= 0 ? idx : 0;
        renderModal();
        photoModal.classList.add("open");
        photoModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    const closeModal = () => {
        photoModal.classList.remove("open");
        photoModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    };

    const stepModal = (dir) => {
        if (!activeModalList.length) return;
        activeModalIndex = (activeModalIndex + dir + activeModalList.length) % activeModalList.length;
        renderModal();
    };

    document.getElementById("modalClose").addEventListener("click", closeModal);
    document.getElementById("modalPrev").addEventListener("click", () => stepModal(-1));
    document.getElementById("modalNext").addEventListener("click", () => stepModal(1));
    photoModal.addEventListener("click", (e) => { if (e.target === photoModal) closeModal(); });
    modalImg.addEventListener("click", () => sheetStage.classList.toggle("zoomed"));
    document.getElementById("modalSurpriseBtn").addEventListener("click", openRandomSanctuary);

    modalSaveBtn.addEventListener("click", () => {
        const p = activeModalList[activeModalIndex];
        if (p) toggleSave(p);
    });
    document.getElementById("modalPlaceBtn").addEventListener("click", () => {
        const p = activeModalList[activeModalIndex];
        if (!p) return;
        closeModal();
        selectCountry(p.country);
    });

    async function downloadPhoto(photo) {
        try {
            const directUrl = await resolveCorsImageUrl(photo.url, 1800);
            const res = await fetch(directUrl, { mode: "cors" });
            if (!res.ok) throw new Error();
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Riwaq-${photo.id}.jpg`;
            a.click();
            URL.revokeObjectURL(url);
            showToast(`Downloading “${photo.title}”`);
        } catch {
            window.open(photo.url, "_blank", "noopener");
            showToast("Opened full-resolution photo in a new tab");
        }
    }
    document.getElementById("modalDownloadBtn").addEventListener("click", () => {
        const p = activeModalList[activeModalIndex];
        if (p) downloadPhoto(p);
    });

    /* ======================================================================
       8. PRAYER TIMES & QIBLA COMPASS ENGINE (PURE ASTRONOMICAL JS — OFFLINE READY)
       ====================================================================== */
    const prayerBackdrop = document.getElementById("prayerBackdrop");
    const prayerDrawer = document.getElementById("prayerDrawer");
    const prayerCitySelect = document.getElementById("prayerCitySelect");
    const prayerTimesList = document.getElementById("prayerTimesList");
    const nextPrayerLabel = document.getElementById("nextPrayerLabel");
    const nextPrayerName = document.getElementById("nextPrayerName");
    const nextPrayerCountdown = document.getElementById("nextPrayerCountdown");
    const prayerDateLine = document.getElementById("prayerDateLine");
    const headerNextPrayer = document.getElementById("headerNextPrayer");
    const qiblaNeedle = document.getElementById("qiblaNeedle");
    const qiblaBearingText = document.getElementById("qiblaBearingText");
    const qiblaDistanceText = document.getElementById("qiblaDistanceText");

    
    let currentCoord = { lat: 23.8103, lng: 90.4125, tz: 6, label: "Dhaka, Bangladesh" };
    let computedSchedule = [];

    const D2R = Math.PI / 180;
    const R2D = 180 / Math.PI;
    const fixHour = (h) => h - 24 * Math.floor(h / 24);
    const fixAngle = (a) => a - 360 * Math.floor(a / 360);

    const calcPrayerTimes = (lat, lng, tz, dateObj) => {
        const y = dateObj.getFullYear();
        const m = dateObj.getMonth() + 1;
        const d = dateObj.getDate();

        // Julian date at 00:00 UTC
        let jy = y, jm = m;
        if (jm <= 2) { jy -= 1; jm += 12; }
        const A = Math.floor(jy / 100);
        const B = 2 - A + Math.floor(A / 4);
        const jd = Math.floor(365.25 * (jy + 4716)) + Math.floor(30.6001 * (jm + 1)) + d + B - 1524.5;

        const sunPos = (jdate) => {
            const D = jdate - 2451545.0;
            const g = fixAngle(357.529 + 0.98560028 * D);
            const q = fixAngle(280.459 + 0.98564736 * D);
            const L = fixAngle(q + 1.915 * Math.sin(g * D2R) + 0.020 * Math.sin(2 * g * D2R));
            const e = 23.439 - 0.00000036 * D;
            const RA = Math.atan2(Math.cos(e * D2R) * Math.sin(L * D2R), Math.cos(L * D2R)) * R2D / 15;
            const decl = Math.asin(Math.sin(e * D2R) * Math.sin(L * D2R)) * R2D;
            const eqT = (q / 15) - fixHour(RA);
            return { decl, eqT };
        };

        const midDay = (t) => {
            const { eqT } = sunPos(jd + t - lng / 360);
            return fixHour(12 - eqT);
        };

        const sunAngleTime = (angle, t, ccw) => {
            const { decl } = sunPos(jd + t - lng / 360);
            const noon = midDay(t);
            const num = -Math.sin(angle * D2R) - Math.sin(decl * D2R) * Math.sin(lat * D2R);
            const den = Math.cos(decl * D2R) * Math.cos(lat * D2R);
            const ratio = Math.max(-1, Math.min(1, num / den));
            const diff = Math.acos(ratio) * R2D / 15;
            return noon + (ccw ? -diff : diff);
        };

        const asrTime = (factor, t) => {
            const { decl } = sunPos(jd + t - lng / 360);
            const angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
            return sunAngleTime(angle, t, false);
        };

        // Karachi / Islamic Foundation Bangladesh uses 18° Fajr & 18° Isha
        const fajrAngle = 18;
        const ishaAngle = 18;
        const asrFactor = 1;

        const offset = tz - lng / 15;
        const fajr = fixHour(sunAngleTime(fajrAngle, 5 / 24, true) + offset);
        const sunrise = fixHour(sunAngleTime(0.833, 6 / 24, true) + offset);
        const dhuhr = fixHour(midDay(12 / 24) + offset + 2 / 60);
        const asr = fixHour(asrTime(asrFactor, 15 / 24) + offset);
        const maghrib = fixHour(sunAngleTime(0.833, 18 / 24, false) + offset + 2 / 60);
        const isha = fixHour(sunAngleTime(ishaAngle, 19 / 24, false) + offset);

        return [
            { name: "Fajr", icon: "fa-cloud-moon", hours: fajr },
            { name: "Sunrise", icon: "fa-sun", hours: sunrise, isSunrise: true },
            { name: "Dhuhr", icon: "fa-sun", hours: dhuhr },
            { name: "Asr", icon: "fa-cloud-sun", hours: asr },
            { name: "Maghrib", icon: "fa-moon", hours: maghrib },
            { name: "Isha", icon: "fa-star-and-crescent", hours: isha }
        ];
    };

    const formatClock = (decimalHrs) => {
        const totalMin = Math.round(decimalHrs * 60) % 1440;
        let h = Math.floor(totalMin / 60);
        const m = String(totalMin % 60).padStart(2, "0");
        const mer = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return `${h}:${m} ${mer}`;
    };

    const calcQibla = (lat, lng) => {
        const kLat = 21.4225 * D2R;
        const kLng = 39.8262 * D2R;
        const pLat = lat * D2R;
        const pLng = lng * D2R;
        const dLng = kLng - pLng;

        const y = Math.sin(dLng);
        const x = Math.cos(pLat) * Math.tan(kLat) - Math.sin(pLat) * Math.cos(dLng);
        const bearing = fixAngle(Math.atan2(y, x) * R2D);

        // Haversine distance to Makkah in km
        const dLat = kLat - pLat;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(pLat) * Math.cos(kLat) * Math.sin(dLng / 2) ** 2;
        const km = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

        const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
        const compassDir = dirs[Math.round(bearing / 45) % 8];
        return { bearing: Math.round(bearing), compassDir, km };
    };

    const updatePrayerUI = () => {
        const now = new Date();
        computedSchedule = calcPrayerTimes(currentCoord.lat, currentCoord.lng, currentCoord.tz, now);

        // Current clock time in selected city's timezone
        const utcHrs = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
        const cityNowHrs = fixHour(utcHrs + currentCoord.tz);

        let nextItem = computedSchedule.find((p) => !p.isSunrise && p.hours > cityNowHrs);
        let diffHrs;
        if (nextItem) {
            diffHrs = nextItem.hours - cityNowHrs;
        } else {
            nextItem = computedSchedule[0]; // Tomorrow's Fajr
            diffHrs = (24 - cityNowHrs) + nextItem.hours;
        }

        const totalSec = Math.max(0, Math.floor(diffHrs * 3600));
        const hh = String(Math.floor(totalSec / 3600)).padStart(2, "0");
        const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
        const ss = String(totalSec % 60).padStart(2, "0");

        nextPrayerLabel.textContent = `Next Prayer · ${currentCoord.label}`;
        nextPrayerName.textContent = nextItem.name;
        nextPrayerCountdown.textContent = `-${hh}:${mm}:${ss}`;
        headerNextPrayer.textContent = `${nextItem.name} ${formatClock(nextItem.hours)}`;
        prayerDateLine.textContent = document.getElementById("hijriPrimary").textContent;

        prayerTimesList.innerHTML = computedSchedule.map((p) => `
            <li class="prayer-row${p.name === nextItem.name ? " is-next" : ""}">
                <span><i class="fa-solid ${p.icon}"></i> ${p.name}</span>
                <strong>${formatClock(p.hours)}</strong>
            </li>
        `).join("");

        const q = calcQibla(currentCoord.lat, currentCoord.lng);
        qiblaNeedle.style.transform = `rotate(${q.bearing}deg)`;
        qiblaBearingText.textContent = `${q.bearing}° ${q.compassDir}`;
        qiblaDistanceText.textContent = q.km < 15 ? "You are in Makkah" : `~${q.km.toLocaleString()} km to Makkah`;
    };

    const togglePrayerDrawer = (open) => {
        prayerDrawer.classList.toggle("open", open);
        prayerBackdrop.classList.toggle("open", open);
        prayerDrawer.setAttribute("aria-hidden", String(!open));
        document.body.style.overflow = open ? "hidden" : "";
        if (open) updatePrayerUI();
    };

    document.getElementById("openPrayerBtn").addEventListener("click", () => togglePrayerDrawer(true));
    document.getElementById("footPrayer").addEventListener("click", () => togglePrayerDrawer(true));
    document.getElementById("closePrayerBtn").addEventListener("click", () => togglePrayerDrawer(false));
    prayerBackdrop.addEventListener("click", () => togglePrayerDrawer(false));

    prayerCitySelect.addEventListener("change", () => {
        const [lat, lng, tz, ...rest] = prayerCitySelect.value.split(",");
        currentCoord = { lat: Number(lat), lng: Number(lng), tz: Number(tz), label: rest.join(",") };
        updatePrayerUI();
    });

    document.getElementById("locatePrayerBtn").addEventListener("click", () => {
        if (!navigator.geolocation) {
            showToast("Geolocation is unavailable in this browser.");
            return;
        }
        showToast("Detecting your coordinates...");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const tz = -new Date().getTimezoneOffset() / 60;
                currentCoord = { lat: pos.coords.latitude, lng: pos.coords.longitude, tz, label: "Your Location" };
                updatePrayerUI();
                showToast("Prayer times & Qibla updated to your location!");
            },
            () => showToast("Location permission declined — choose a city from the list.")
        );
    });

    updatePrayerUI();
    setInterval(updatePrayerUI, 1000);

    /* ======================================================================
       8B. FRAMED MOSQUE POSTCARD STUDIO (FIXED PREVIEW + CORS-SAFE PNG EXPORT)
       ====================================================================== */
    const postcardModal = document.getElementById("postcardModal");
    const museumPostcard = document.getElementById("museumPostcard");
    const pcPhotoBox = document.getElementById("pcPhotoBox");
    const pcImg = document.getElementById("pcImg");
    const pcLocation = document.getElementById("pcLocation");
    const pcEra = document.getElementById("pcEra");
    const pcTitle = document.getElementById("pcTitle");
    const pcNote = document.getElementById("pcNote");
    const pcEdition = document.getElementById("pcEdition");
    const pcNoteInput = document.getElementById("pcNoteInput");
    const pcEditionInput = document.getElementById("pcEditionInput");
    const downloadPostcardBtn = document.getElementById("downloadPostcardBtn");

    let pcState = { photo: null, finish: "limestone", fit: "cover" };

    const syncPostcardPreview = () => {
        if (!pcState.photo) return;
        museumPostcard.className = `museum-postcard finish-${pcState.finish}`;
        pcPhotoBox.classList.toggle("fit-contain", pcState.fit === "contain");
        pcNote.textContent = pcNoteInput.value.trim() || pcState.photo.desc;
        pcEdition.textContent = (pcEditionInput.value.trim() || "RIWAQ COLLECTION").toUpperCase();
    };

    function openPostcardStudio(photo) {
        pcState.photo = photo;
        // Preview img has NO crossorigin attribute -> renders 100% of images reliably
        pcImg.src = photo.url;
        pcImg.alt = photo.title;
        pcImg.dataset.healedAttempted = "";
        pcImg.onerror = () => healBrokenImage(pcImg, photo);

        pcLocation.textContent = `${photo.city} · ${photo.country}`.toUpperCase();
        pcEra.textContent = photo.era;
        pcTitle.textContent = photo.title;
        pcNoteInput.value = photo.desc;

        document.querySelectorAll(".pc-preset-btn").forEach((b) => b.classList.toggle("active", b.dataset.pcPreset === "story"));
        syncPostcardPreview();

        postcardModal.classList.add("open");
        postcardModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    const closePostcardStudio = () => {
        postcardModal.classList.remove("open");
        postcardModal.setAttribute("aria-hidden", "true");
        if (!photoModal.classList.contains("open") && !prayerDrawer.classList.contains("open")) {
            document.body.style.overflow = "";
        }
    };

    document.getElementById("modalPostcardBtn").addEventListener("click", () => {
        const p = activeModalList[activeModalIndex];
        if (p) openPostcardStudio(p);
    });
    document.getElementById("heroPostcardBtn").addEventListener("click", () => {
        const pick = filteredPhotos[0] || PHOTOS[0];
        if (pick) openPostcardStudio(pick);
    });
    document.getElementById("contextPostcardBtn").addEventListener("click", () => {
        const pick = filteredPhotos[0] || PHOTOS[0];
        if (pick) openPostcardStudio(pick);
    });
    document.getElementById("pcShufflePhotoBtn").addEventListener("click", () => {
        const pool = filteredPhotos.length > 1
            ? filteredPhotos.filter((p) => p.id !== pcState.photo?.id)
            : RAW_PHOTOS.filter((p) => p.id !== pcState.photo?.id);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) openPostcardStudio(pick);
    });

    document.getElementById("closePostcardBtn").addEventListener("click", closePostcardStudio);
    postcardModal.addEventListener("click", (e) => { if (e.target === postcardModal) closePostcardStudio(); });

    document.querySelectorAll(".pc-finish-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".pc-finish-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            pcState.finish = btn.dataset.pcFinish;
            syncPostcardPreview();
        });
    });

    document.querySelectorAll(".pc-fit-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".pc-fit-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            pcState.fit = btn.dataset.pcFit;
            syncPostcardPreview();
        });
    });

    document.querySelectorAll(".pc-preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (!pcState.photo) return;
            document.querySelectorAll(".pc-preset-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const mode = btn.dataset.pcPreset;
            if (mode === "story") pcNoteInput.value = pcState.photo.desc;
            else if (mode === "jumuah") pcNoteInput.value = "Jumu'ah Mubarak — May peace, light, and barakah fill your home today.";
            else if (mode === "peace") pcNoteInput.value = "“Indeed, in the remembrance of Allah do hearts find rest.” — Surah Ar-Ra'd 13:28";
            syncPostcardPreview();
        });
    });

    pcNoteInput.addEventListener("input", syncPostcardPreview);
    pcEditionInput.addEventListener("input", syncPostcardPreview);

    const drawRoundRect = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    };

    const wrapCanvasText = (ctx, text, maxW, maxLines = 3) => {
        const words = text.split(/\s+/);
        const lines = [];
        let line = "";
        for (const w of words) {
            const test = line ? `${line} ${w}` : w;
            if (ctx.measureText(test).width <= maxW) {
                line = test;
            } else {
                if (line) lines.push(line);
                line = w;
                if (lines.length === maxLines - 1) break;
            }
        }
        if (line && lines.length < maxLines) lines.push(line);
        return lines;
    };

    const loadCorsImageSafe = async (rawUrl) => {
        const directUrl = await resolveCorsImageUrl(rawUrl, 1400);
        try {
            const res = await fetch(directUrl, { mode: "cors" });
            if (!res.ok) throw new Error();
            const blob = await res.blob();
            const objUrl = URL.createObjectURL(blob);
            return await new Promise((resolve) => {
                const img = new Image();
                img.onload = () => { URL.revokeObjectURL(objUrl); resolve(img); };
                img.onerror = () => { URL.revokeObjectURL(objUrl); resolve(null); };
                img.src = objUrl;
            });
        } catch {
            return await new Promise((resolve) => {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.onload = () => resolve(img);
                img.onerror = () => resolve(null);
                img.src = directUrl;
            });
        }
    };

    downloadPostcardBtn.addEventListener("click", async () => {
        if (!pcState.photo) return;
        const origLabel = downloadPostcardBtn.innerHTML;
        downloadPostcardBtn.disabled = true;
        downloadPostcardBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Preparing PNG...`;

        try {
            if (document.fonts && document.fonts.ready) await document.fonts.ready;

            const W = 1400;
            const H = 1750;
            const R = 54;
            const canvas = document.createElement("canvas");
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext("2d");

            const styles = {
                limestone: { bg1: "#fbf7ef", bg2: "#eee3cf", text: "#15231f", muted: "#58655f", accent: "#a67a34", border: "rgba(181,137,67,0.72)", border2: "rgba(181,137,67,0.3)" },
                emerald: { bg1: "#145642", bg2: "#08281f", text: "#f7f1e6", muted: "rgba(247,241,230,0.78)", accent: "#e5c27b", border: "rgba(229,194,123,0.68)", border2: "rgba(229,194,123,0.28)" },
                obsidian: { bg1: "#17201d", bg2: "#090e0d", text: "#f2ece1", muted: "rgba(242,236,225,0.72)", accent: "#dfb76c", border: "rgba(223,183,108,0.6)", border2: "rgba(223,183,108,0.24)" }
            };
            const st = styles[pcState.finish];

            ctx.save();
            drawRoundRect(ctx, 4, 4, W - 8, H - 8, R);
            ctx.clip();

            const bgGrad = ctx.createLinearGradient(0, 0, W, H);
            bgGrad.addColorStop(0, st.bg1);
            bgGrad.addColorStop(1, st.bg2);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, W, H);

            drawRoundRect(ctx, 54, 54, W - 108, H - 108, 32);
            ctx.strokeStyle = st.border;
            ctx.lineWidth = 3;
            ctx.stroke();

            drawRoundRect(ctx, 68, 68, W - 136, H - 136, 24);
            ctx.strokeStyle = st.border2;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Photo Frame Box
            const px = 104, py = 104, pw = W - 208, ph = 940;
            ctx.save();
            drawRoundRect(ctx, px, py, pw, ph, 18);
            ctx.clip();
            ctx.fillStyle = "#0d1a16";
            ctx.fillRect(px, py, pw, ph);

            const loaded = await loadCorsImageSafe(pcState.photo.url);
            if (loaded) {
                if (pcState.fit === "contain") {
                    const padImg = 20;
                    const sc = Math.min((pw - padImg * 2) / loaded.width, (ph - padImg * 2) / loaded.height);
                    const dw = loaded.width * sc;
                    const dh = loaded.height * sc;
                    ctx.drawImage(loaded, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
                } else {
                    const sc = Math.max(pw / loaded.width, ph / loaded.height);
                    const dw = loaded.width * sc;
                    const dh = loaded.height * sc;
                    ctx.drawImage(loaded, px + (pw - dw) / 2, py + (ph - dh) * 0.3, dw, dh);
                }
            }
            ctx.restore();

            drawRoundRect(ctx, px, py, pw, ph, 18);
            ctx.strokeStyle = st.border;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Typography
            ctx.textAlign = "center";
            ctx.fillStyle = st.accent;
            ctx.font = "600 24px 'Outfit', sans-serif";
            const placeStr = `${pcState.photo.city.toUpperCase()}  ·  ${pcState.photo.country.toUpperCase()}   ✦   ${pcState.photo.era.toUpperCase()}`;
            ctx.fillText(placeStr.slice(0, 62), W / 2, 1136);

            ctx.fillStyle = st.text;
            const titleSize = pcState.photo.title.length > 26 ? 48 : 58;
            ctx.font = `600 ${titleSize}px 'Cinzel', Georgia, serif`;
            ctx.fillText(pcState.photo.title, W / 2, 1222);

            ctx.fillStyle = st.muted;
            ctx.font = "italic 500 38px 'Cormorant Garamond', Georgia, serif";
            const noteLines = wrapCanvasText(ctx, pcNote.textContent, W - 250, 3);
            noteLines.forEach((ln, i) => ctx.fillText(ln, W / 2, 1304 + i * 54));

            ctx.strokeStyle = st.border;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(104, 1556);
            ctx.lineTo(W - 104, 1556);
            ctx.stroke();

            ctx.textAlign = "left";
            ctx.fillStyle = st.accent;
            ctx.font = "700 30px 'Cinzel', Georgia, serif";
            ctx.fillText("RIWAQ", 108, 1624);
            const rw = ctx.measureText("RIWAQ  ").width;
            ctx.font = "400 34px 'Amiri', Georgia, serif";
            ctx.fillText("رواق", 108 + rw, 1624);

            ctx.textAlign = "right";
            ctx.fillStyle = st.muted;
            ctx.font = "600 22px 'Outfit', sans-serif";
            ctx.fillText(pcEdition.textContent, W - 108, 1622);

            ctx.restore();

            drawRoundRect(ctx, 4, 4, W - 8, H - 8, R);
            ctx.strokeStyle = st.border;
            ctx.lineWidth = 3;
            ctx.stroke();

            const link = document.createElement("a");
            link.download = `Riwaq-Postcard-${pcState.photo.id}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
            showToast("Postcard PNG saved!");
        } catch {
            showToast("Could not export postcard for this image.");
        } finally {
            downloadPostcardBtn.disabled = false;
            downloadPostcardBtn.innerHTML = origLabel;
        }
    });

    /* ======================================================================
       9. KEYBOARD, RESIZE & TOAST HELPERS
       ====================================================================== */
    document.addEventListener("keydown", (e) => {
        if (entryGate && !entryGate.classList.contains("gate-done") && !entryGate.classList.contains("opening")) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openEntryGate();
            }
            return;
        }
        if (e.key === "Escape") {
            if (postcardModal.classList.contains("open")) closePostcardStudio();
            else if (photoModal.classList.contains("open")) closeModal();
            if (prayerDrawer.classList.contains("open")) togglePrayerDrawer(false);
        }
        if (photoModal.classList.contains("open") && !postcardModal.classList.contains("open")) {
            if (e.key === "ArrowLeft") stepModal(-1);
            else if (e.key === "ArrowRight") stepModal(1);
        }
    });

    let lastCols = getColCount();
    window.addEventListener("resize", () => {
        const c = getColCount();
        if (c !== lastCols) {
            lastCols = c;
            if (activeView === "explore" && filteredPhotos.length) renderExplore();
            if (activeView === "saved") renderSavedView();
        }
    });

    const toast = document.getElementById("toast");
    let toastTimer;
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
    }

    function esc(str) {
        return String(str || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    // Initialize
    buildCountryRail();
    buildFooterCountries();
    persistSaved();
    renderExplore();
});
