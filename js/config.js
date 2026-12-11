/**
 * txrzxn.site — Configuration & Constants
 * Single source of truth for all static data
 */

export const ME = {
  name: "txrzxn",
  tz: "Europe/Madrid",
  site: "txrzxn.com",
  discordId: "1224338890417111172",
  links: [
    ["TikTok", "@sinister08241", "https://www.tiktok.com/@sinister08241"],
    ["Instagram", "@trznn8", "https://www.instagram.com/trznn8/"],
    ["Apple Music", "txrzxn", "https://music.apple.com/"],
    ["GitHub", "txrzxn-08", "https://github.com/txrzxn-08"],
    ["Mail", "azizgarti12@gmail.com", "mailto:azizgarti12@gmail.com"],
    ["Discord", "txrzxn08", "https://discord.com/users/1224338890417111172"]
  ]
};

export const T = {
  en: { n: "English", role: "IT student", tag: "I like music, networks and building things.", time: "Local time", lang: "Language", online: "Online", idle: "Away", dnd: "Do not disturb", offline: "Offline", unk: "Status unavailable", chk: "Checking…", play: "Playing", listen: "Listening to" },
  es: { n: "Español", role: "Estudiante de informática", tag: "Me gustan la música, las redes y crear cosas.", time: "Hora local", lang: "Idioma", online: "En línea", idle: "Ausente", dnd: "No molestar", offline: "Desconectado", unk: "Estado no disponible", chk: "Comprobando…", play: "Jugando a", listen: "Escuchando" },
  fr: { n: "Français", role: "Étudiant en informatique", tag: "J'aime la musique, les réseaux et créer des choses.", time: "Heure locale", lang: "Langue", online: "En ligne", idle: "Absent", dnd: "Ne pas déranger", offline: "Hors ligne", unk: "Statut indisponible", chk: "Vérification…", play: "Joue à", listen: "Écoute" },
  ca: { n: "Català", role: "Estudiant d'informàtica", tag: "M'agraden la música, les xarxes i crear coses.", time: "Hora local", lang: "Idioma", online: "En línia", idle: "Absent", dnd: "No molestar", offline: "Desconnectat", unk: "Estat no disponible", chk: "Comprovant…", play: "Jugant a", listen: "Escoltant" },
  ar: { n: "العربية", role: "طالب تقنية معلومات", tag: "أحب الموسيقى والشبكات وبناء الأشياء.", time: "الوقت المحلي", lang: "اللغة", online: "متصل", idle: "بعيد", dnd: "الرجاء عدم الإزعاج", offline: "غير متصل", unk: "الحالة غير متاحة", chk: "جارٍ التحقق…", play: "يلعب", listen: "يستمع إلى" }
};

export const P = {
  en: ["resolving DNS records...", "uploading files over FTP", "ping 8.8.8.8: 12 ms", "subnetting is fun", "TCP handshake: SYN, ACK", "DHCP lease renewed", "routing packets", "tunneling through a VPN", "port 443 is open"],
  es: ["resolviendo registros DNS...", "subiendo archivos por FTP", "ping 8.8.8.8: 12 ms", "hacer subredes es divertido", "apretón TCP: SYN, ACK", "concesión DHCP renovada", "enrutando paquetes", "túnel a través de una VPN", "el puerto 443 está abierto"],
  fr: ["résolution des enregistrements DNS...", "envoi de fichiers via FTP", "ping 8.8.8.8 : 12 ms", "le subnetting, c'est fun", "poignée de main TCP : SYN, ACK", "bail DHCP renouvelé", "routage des paquets", "tunnel via un VPN", "le port 443 est ouvert"],
  ca: ["resolent registres DNS...", "pujant fitxers per FTP", "ping 8.8.8.8: 12 ms", "fer subxarxes és divertit", "encaixada TCP: SYN, ACK", "concessió DHCP renovada", "encaminant paquets", "túnel a través d'una VPN", "el port 443 està obert"],
  ar: ["جارٍ حل سجلات DNS...", "رفع الملفات عبر FTP", "ping 8.8.8.8: 12ms", "تقسيم الشبكات الفرعية ممتع", "مصافحة TCP: SYN وACK", "تم تجديد عقد DHCP", "توجيه الحزم", "نفق عبر VPN", "المنفذ 443 مفتوح"]
};

// Canvas quality presets
export const QUALITY = {
  high: { stars: 120, cubes: 6, gridLines: 20, orbits: 3, satelliteSize: 5 },
  medium: { stars: 70, cubes: 4, gridLines: 14, orbits: 2, satelliteSize: 4 },
  low: { stars: 30, cubes: 2, gridLines: 8, orbits: 1, satelliteSize: 3 }
};

// Reduced motion keyframes (CSS-driven where possible)
export const REDUCED_MOTION_KEYS = [
  'float', 'flow', 'gl', 'blink', 'pulse', 'twinkle', 'scan', 'tick'
];