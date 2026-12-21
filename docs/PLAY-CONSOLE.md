# Google Play Console answers

App: **EveryCoo: Learn & Play** · package `app.everycoo.learnplay` · support email **EveryCoo.app@gmail.com**

## Before the first upload: app signing (important)

*Setup → App integrity → App signing*: choose **"Use the same key as another app in this developer account"**
and pick **EveryCoo**. This is what lets EveryCoo read play history on the same phone (docs/LINK.md). It can
only be chosen before the first release. Upload key: EveryCoo's upload key can be reused (same four
`UPLOAD_*` secrets).

## App content

**Privacy policy:** publish `docs/PRIVACY.md` at a public URL (e.g. this repo's GitHub Pages or the file's GitHub
link) and paste the URL. The same text is in the app (Grown-ups → Read the privacy policy).

**Ads:** No, the app contains no ads.

**App access:** All functionality is available without special access (no sign-in). The grown-ups area asks a
times-table question written in words, with the answer typed on a keypad. Reviewers can just answer it.

**Content rating (IARC questionnaire):** category *Reference, News, or Educational* (or *All other app types*
if offered). Answer **No** to everything: violence, fear, sexuality, language, controlled substances, gambling
and simulated gambling, crude humour. User interaction: **No** user-to-user communication, **no** sharing of
location, **no** user-generated content shared with others, **no** digital purchases (unless a paid unlock is
added: then Yes). Expected result: PEGI 3 / ESRB Everyone / USK 0.

**Target audience and content:** age groups **Ages 5 and under** only (the app is played with a parent). Should the app
appeal to children? Yes. → The app is in the **Families programme** and must meet the Families policy (below).

**News app:** No. **COVID-19 apps:** No. **Government app:** No. **Financial features:** None. **Health:** No health features.

**Data safety**
- Does your app collect or share any of the required user data types? **No.**
  (Names, birthdays, photos and play history are stored only on the device and never sent off it. Google's
  definition of "collect" means sent off the device, so this is "No".)
- Is all user data encrypted in transit? Not applicable (nothing is transmitted).
- Do you provide a way for users to request that their data be deleted? Not applicable (no data collected).
  Parents can clear play history and remove children in the app, or uninstall.
- Data shared with EveryCoo on the same device stays on the device: not "sharing" in Play's terms, since
  nothing is transferred off the device. EveryCoo's own listing covers what EveryCoo syncs to the parent's
  Google Drive.

**Families policy checklist** (all met in this build; CI checks the starred ones on every build)
- ★ No ads, no ad SDKs, no advertising ID (`AD_ID` removed in the manifest)
- ★ No analytics, crash reporting, Firebase or tracking SDKs
- No sign-in of any kind
- ★ Only the permissions it needs: VIBRATE, INTERNET (normal permissions, no prompts; the web view needs
  INTERNET to load the app's own files and nothing goes online, enforced by a Content-Security-Policy and a CI check),
  RECORD_AUDIO and MODIFY_AUDIO_SETTINGS (a grown-up recording themselves reading a story, behind the parental gate;
  recordings stay on the device). Data safety: audio is **not collected** (it never leaves the device).
- Parental gate in front of settings, the privacy policy, the contact email, and any future purchase or link
- No location, camera, microphone or contacts
- Photo cards use the system photo picker (no storage permission)
- ★ No cloud backup of children's data (`allowBackup=false`)
- Teacher Approved: optional; can be applied for after launch

## Store listing (draft)

- **Name:** EveryCoo: Learn & Play
- **Short description:** Calm, ad-free first-words, counting and play, for little ones with a grown-up.
- **Category:** Education. **Tags:** Educational, Kids. **Contact email:** EveryCoo.app@gmail.com
