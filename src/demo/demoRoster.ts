// Demo Handling roster. 100% invented data. Planted: 1 short rest (R01) and 1 uncovered shift (R05).
export const DEMO_CSV = `date,staff_id,name,position,qualifications,shift,start,end
2026-01-05,S09,Jana Ghost,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-05,S06,Sara Pretend,Check-out,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-05,S16,Fadi Story,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-05,S13,Hana Make,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-05,S26,Khaled Token,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-05,S28,Magdy Imagi,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-05,S30,Tarek Mirage,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-05,S21,Adel Shadow,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-05,S07,Heba Phantom,Check-in Counter,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-05,S02,Yasmin Draft,Check-out,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-05,S11,Aya Fakir,Check Visa,Check Visa;Baggage Services;Transfer Desk,E,14:00,22:00
2026-01-05,S18,Hassan Sim,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-05,S19,Rania Trial,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-05,S36,Nour Dream,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-05,S34,Sherif Testa,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-05,S27,Omar Sample,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-05,S01,Karim Pseudo,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-05,S04,Walid Faux,Check-out,Check-in Counter;Check-out;Transfer Desk,N,22:00,06:00
2026-01-05,S14,Sami Mythos,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-05,S10,Dina Invent,Baggage Services,Check Visa;Baggage Services;Gate Control,N,22:00,06:00
2026-01-05,S22,Mona Pilotless,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-05,S35,Youssef Model,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-05,S33,Layla Replica,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-05,S20,Lina Notreal,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-06,S08,Maya Echo,Check-in Counter,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-06,S15,Bassem Dummy,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-06,S13,Hana Make,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-06,S21,Adel Shadow,Gate Control,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-06,S31,Malak Example,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-06,S30,Tarek Mirage,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-06,S25,Reem Demo,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-06,S02,Yasmin Draft,Check-in Counter,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-06,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-06,S11,Aya Fakir,Check Visa,Check Visa;Baggage Services;Transfer Desk,E,14:00,22:00
2026-01-06,S18,Hassan Sim,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-06,S27,Omar Sample,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-06,S34,Sherif Testa,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-06,S36,Nour Dream,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-06,S19,Rania Trial,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-06,S03,Salma Paper,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-06,S05,Farah Fable,Check-out,Check-in Counter;Check-out,N,22:00,06:00
2026-01-06,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-06,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-06,S23,Nabil Mock,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-06,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,N,22:00,06:00
2026-01-06,S32,Ramy Placeholder,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-06,S24,Amir Proxy,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-07,S04,Walid Faux,Check-in Counter,Check-in Counter;Check-out;Transfer Desk,M,06:00,14:00
2026-01-07,S06,Sara Pretend,Check-out,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-07,S15,Bassem Dummy,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-07,S10,Dina Invent,Baggage Services,Check Visa;Baggage Services;Gate Control,M,06:00,14:00
2026-01-07,S25,Reem Demo,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-07,S28,Magdy Imagi,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-07,S31,Malak Example,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-07,S22,Mona Pilotless,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-07,S01,Karim Pseudo,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-07,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-07,S16,Fadi Story,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-07,S14,Sami Mythos,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-07,S26,Khaled Token,Gate Control,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-07,S33,Layla Replica,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-07,S35,Youssef Model,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-07,S20,Lina Notreal,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-07,S03,Salma Paper,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-07,S08,Maya Echo,Check-out,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-07,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-07,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-07,S24,Amir Proxy,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-07,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,N,22:00,06:00
2026-01-07,S32,Ramy Placeholder,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-07,S23,Nabil Mock,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-08,S06,Sara Pretend,Check-in Counter,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-08,S04,Walid Faux,Check-out,Check-in Counter;Check-out;Transfer Desk,M,06:00,14:00
2026-01-08,S15,Bassem Dummy,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-08,S11,Aya Fakir,Baggage Services,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-08,S25,Reem Demo,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-08,S28,Magdy Imagi,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-08,S34,Sherif Testa,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-08,S22,Mona Pilotless,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-08,S01,Karim Pseudo,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-08,S02,Yasmin Draft,Check-out,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-08,S14,Sami Mythos,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-08,S16,Fadi Story,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-08,S26,Khaled Token,Gate Control,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-08,S33,Layla Replica,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-08,S30,Tarek Mirage,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-08,S21,Adel Shadow,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-08,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-08,S08,Maya Echo,Check-out,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-08,S13,Hana Make,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-08,S10,Dina Invent,Baggage Services,Check Visa;Baggage Services;Gate Control,N,22:00,06:00
2026-01-08,S27,Omar Sample,Gate Control,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-08,S31,Malak Example,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-08,S35,Youssef Model,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-08,S20,Lina Notreal,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-09,S03,Salma Paper,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-09,S06,Sara Pretend,Check-out,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-09,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-09,S11,Aya Fakir,Baggage Services,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-09,S23,Nabil Mock,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-09,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,M,06:00,14:00
2026-01-09,S28,Magdy Imagi,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-09,S22,Mona Pilotless,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-09,S02,Yasmin Draft,Check-in Counter,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-09,S01,Karim Pseudo,Check-out,Check-in Counter;Check-out,E,14:00,22:00
2026-01-09,S16,Fadi Story,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-09,S15,Bassem Dummy,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-09,S21,Adel Shadow,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-09,S30,Tarek Mirage,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-09,S33,Layla Replica,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-09,S26,Khaled Token,Transfer Desk,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-09,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-09,S09,Jana Ghost,Check-out,Check-in Counter;Check-out,N,22:00,06:00
2026-01-09,S18,Hassan Sim,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-09,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-09,S19,Rania Trial,Gate Control,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-09,S32,Ramy Placeholder,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-09,S36,Nour Dream,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-09,S24,Amir Proxy,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-10,S08,Maya Echo,Check-in Counter,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-10,S03,Salma Paper,Check-out,Check-in Counter;Check-out,M,06:00,14:00
2026-01-10,S14,Sami Mythos,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-10,S17,Ziad Stand,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-10,S23,Nabil Mock,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-10,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,M,06:00,14:00
2026-01-10,S34,Sherif Testa,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-10,S27,Omar Sample,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-10,S04,Walid Faux,Check-in Counter,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-10,S02,Yasmin Draft,Check-out,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-10,S10,Dina Invent,Check Visa,Check Visa;Baggage Services;Gate Control,E,14:00,22:00
2026-01-10,S13,Hana Make,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-10,S20,Lina Notreal,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-10,S35,Youssef Model,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-10,S31,Malak Example,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-10,S25,Reem Demo,Transfer Desk,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-10,S09,Jana Ghost,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-10,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,N,22:00,06:00
2026-01-10,S18,Hassan Sim,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-10,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-10,S24,Amir Proxy,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-10,S36,Nour Dream,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-10,S32,Ramy Placeholder,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-10,S19,Rania Trial,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-11,S08,Maya Echo,Check-in Counter,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-11,S03,Salma Paper,Check-out,Check-in Counter;Check-out,M,06:00,14:00
2026-01-11,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-11,S15,Bassem Dummy,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-11,S26,Khaled Token,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-11,S34,Sherif Testa,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-11,S28,Magdy Imagi,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-11,S21,Adel Shadow,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-11,S04,Walid Faux,Check-in Counter,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-11,S01,Karim Pseudo,Check-out,Check-in Counter;Check-out,E,14:00,22:00
2026-01-11,S10,Dina Invent,Check Visa,Check Visa;Baggage Services;Gate Control,E,14:00,22:00
2026-01-11,S13,Hana Make,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-11,S20,Lina Notreal,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-11,S35,Youssef Model,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-11,S31,Malak Example,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-11,S25,Reem Demo,Transfer Desk,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-11,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-11,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,N,22:00,06:00
2026-01-11,S11,Aya Fakir,Check Visa,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-11,S14,Sami Mythos,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-11,S27,Omar Sample,Gate Control,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-11,S33,Layla Replica,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-11,S29,Tamer Fiction,Load Control,Flight Control;Load Control;Transfer Desk,N,22:00,06:00
2026-01-11,S23,Nabil Mock,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-12,S08,Maya Echo,Check-in Counter,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-12,S03,Salma Paper,Check-out,Check-in Counter;Check-out,M,06:00,14:00
2026-01-12,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-12,S15,Bassem Dummy,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-12,S21,Adel Shadow,Gate Control,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-12,S28,Magdy Imagi,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-12,S34,Sherif Testa,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-12,S26,Khaled Token,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-12,S01,Karim Pseudo,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-12,S04,Walid Faux,Check-out,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-12,S10,Dina Invent,Check Visa,Check Visa;Baggage Services;Gate Control,E,14:00,22:00
2026-01-12,S13,Hana Make,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-12,S20,Lina Notreal,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-12,S31,Malak Example,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-12,S35,Youssef Model,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-12,S19,Rania Trial,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-12,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-12,S06,Sara Pretend,Check-out,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-12,S11,Aya Fakir,Check Visa,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-12,S14,Sami Mythos,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-12,S23,Nabil Mock,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-12,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,N,22:00,06:00
2026-01-12,S33,Layla Replica,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-12,S25,Reem Demo,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-13,S07,Heba Phantom,Check-in Counter,Check-in Counter;Check-out;Flight Control,M,06:00,14:00
2026-01-13,S08,Maya Echo,Check-out,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-13,S12,Nadine Stub,Check Visa,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-13,S15,Bassem Dummy,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-13,S22,Mona Pilotless,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-13,S36,Nour Dream,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-13,S34,Sherif Testa,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-13,S26,Khaled Token,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-13,S04,Walid Faux,Check-in Counter,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-13,S01,Karim Pseudo,Check-out,Check-in Counter;Check-out,E,14:00,22:00
2026-01-13,S21,Adel Shadow,Check Visa,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-13,S13,Hana Make,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-13,S20,Lina Notreal,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-13,S31,Malak Example,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-13,S35,Youssef Model,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-13,S19,Rania Trial,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-13,S02,Yasmin Draft,Check-in Counter,Check-in Counter;Check-out;Flight Control,N,22:00,06:00
2026-01-13,S09,Jana Ghost,Check-out,Check-in Counter;Check-out,N,22:00,06:00
2026-01-13,S16,Fadi Story,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-13,S18,Hassan Sim,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-13,S27,Omar Sample,Gate Control,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-13,S32,Ramy Placeholder,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-13,S30,Tarek Mirage,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-13,S24,Amir Proxy,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-14,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-14,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,M,06:00,14:00
2026-01-14,S12,Nadine Stub,Check Visa,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-14,S14,Sami Mythos,Baggage Services,Check Visa;Baggage Services,M,06:00,14:00
2026-01-14,S23,Nabil Mock,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-14,S36,Nour Dream,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-14,S33,Layla Replica,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-14,S21,Adel Shadow,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-14,S03,Salma Paper,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-14,S01,Karim Pseudo,Check-out,Check-in Counter;Check-out,E,14:00,22:00
2026-01-14,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-14,S11,Aya Fakir,Baggage Services,Check Visa;Baggage Services;Transfer Desk,E,14:00,22:00
2026-01-14,S25,Reem Demo,Gate Control,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-14,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,E,14:00,22:00
2026-01-14,S28,Magdy Imagi,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-14,S20,Lina Notreal,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-14,S09,Jana Ghost,Check-in Counter,Check-in Counter;Check-out,N,22:00,06:00
2026-01-14,S02,Yasmin Draft,Check-out,Check-in Counter;Check-out;Flight Control,N,22:00,06:00
2026-01-14,S18,Hassan Sim,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-14,S16,Fadi Story,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-14,S27,Omar Sample,Gate Control,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-14,S32,Ramy Placeholder,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-14,S30,Tarek Mirage,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-14,S22,Mona Pilotless,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-15,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-15,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,M,06:00,14:00
2026-01-15,S10,Dina Invent,Check Visa,Check Visa;Baggage Services;Gate Control,M,06:00,14:00
2026-01-15,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-15,S21,Adel Shadow,Gate Control,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-15,S33,Layla Replica,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-15,S35,Youssef Model,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-15,S23,Nabil Mock,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-15,S03,Salma Paper,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-15,S04,Walid Faux,Check-out,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-15,S11,Aya Fakir,Check Visa,Check Visa;Baggage Services;Transfer Desk,E,14:00,22:00
2026-01-15,S17,Ziad Stand,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-15,S25,Reem Demo,Gate Control,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-15,S28,Magdy Imagi,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-15,S36,Nour Dream,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-15,S26,Khaled Token,Transfer Desk,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-15,S06,Sara Pretend,Check-in Counter,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-15,S08,Maya Echo,Check-out,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-15,S14,Sami Mythos,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-15,S15,Bassem Dummy,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-15,S24,Amir Proxy,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-15,S31,Malak Example,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-15,S29,Tamer Fiction,Load Control,Flight Control;Load Control;Transfer Desk,N,22:00,06:00
2026-01-15,S22,Mona Pilotless,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-16,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-16,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,M,06:00,14:00
2026-01-16,S18,Hassan Sim,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-16,S10,Dina Invent,Baggage Services,Check Visa;Baggage Services;Gate Control,M,06:00,14:00
2026-01-16,S19,Rania Trial,Gate Control,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-16,S30,Tarek Mirage,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-16,S33,Layla Replica,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-16,S21,Adel Shadow,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-16,S04,Walid Faux,Check-in Counter,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-16,S03,Salma Paper,Check-out,Check-in Counter;Check-out,E,14:00,22:00
2026-01-16,S17,Ziad Stand,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-16,S11,Aya Fakir,Baggage Services,Check Visa;Baggage Services;Transfer Desk,E,14:00,22:00
2026-01-16,S25,Reem Demo,Gate Control,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-16,S28,Magdy Imagi,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-16,S36,Nour Dream,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-16,S26,Khaled Token,Transfer Desk,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-16,S02,Yasmin Draft,Check-in Counter,Check-in Counter;Check-out;Flight Control,N,22:00,06:00
2026-01-16,S09,Jana Ghost,Check-out,Check-in Counter;Check-out,N,22:00,06:00
2026-01-16,S13,Hana Make,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-16,S16,Fadi Story,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-16,S24,Amir Proxy,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-16,S34,Sherif Testa,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-16,S32,Ramy Placeholder,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-16,S27,Omar Sample,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-17,S01,Karim Pseudo,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-17,S08,Maya Echo,Check-out,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-17,S18,Hassan Sim,Check Visa,Check Visa;Baggage Services,M,06:00,14:00
2026-01-17,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-17,S19,Rania Trial,Gate Control,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-17,S30,Tarek Mirage,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-17,S31,Malak Example,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-17,S23,Nabil Mock,Transfer Desk,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-17,S03,Salma Paper,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-17,S04,Walid Faux,Check-out,Check-in Counter;Check-out;Transfer Desk,E,14:00,22:00
2026-01-17,S14,Sami Mythos,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-17,S15,Bassem Dummy,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-17,S20,Lina Notreal,Gate Control,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-17,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,E,14:00,22:00
2026-01-17,S35,Youssef Model,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-17,S25,Reem Demo,Transfer Desk,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-17,S06,Sara Pretend,Check-in Counter,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-17,S09,Jana Ghost,Check-out,Check-in Counter;Check-out,N,22:00,06:00
2026-01-17,S13,Hana Make,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-17,S16,Fadi Story,Baggage Services,Check Visa;Baggage Services,N,22:00,06:00
2026-01-17,S22,Mona Pilotless,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-17,S34,Sherif Testa,Flight Control,Flight Control;Load Control,N,22:00,06:00
2026-01-17,S32,Ramy Placeholder,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-17,S27,Omar Sample,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,N,22:00,06:00
2026-01-18,S01,Karim Pseudo,Check-in Counter,Check-in Counter;Check-out,M,06:00,14:00
2026-01-18,S08,Maya Echo,Check-out,Check-in Counter;Check-out;Baggage Services,M,06:00,14:00
2026-01-18,S11,Aya Fakir,Check Visa,Check Visa;Baggage Services;Transfer Desk,M,06:00,14:00
2026-01-18,S10,Dina Invent,Baggage Services,Check Visa;Baggage Services;Gate Control,M,06:00,14:00
2026-01-18,S23,Nabil Mock,Gate Control,Gate Control;Transfer Desk,M,06:00,14:00
2026-01-18,S30,Tarek Mirage,Flight Control,Flight Control;Load Control,M,06:00,14:00
2026-01-18,S33,Layla Replica,Load Control,Flight Control;Load Control,M,06:00,14:00
2026-01-18,S19,Rania Trial,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,M,06:00,14:00
2026-01-18,S05,Farah Fable,Check-in Counter,Check-in Counter;Check-out,E,14:00,22:00
2026-01-18,S07,Heba Phantom,Check-out,Check-in Counter;Check-out;Flight Control,E,14:00,22:00
2026-01-18,S14,Sami Mythos,Check Visa,Check Visa;Baggage Services,E,14:00,22:00
2026-01-18,S17,Ziad Stand,Baggage Services,Check Visa;Baggage Services,E,14:00,22:00
2026-01-18,S26,Khaled Token,Gate Control,Gate Control;Transfer Desk,E,14:00,22:00
2026-01-18,S35,Youssef Model,Flight Control,Flight Control;Load Control,E,14:00,22:00
2026-01-18,S36,Nour Dream,Load Control,Flight Control;Load Control,E,14:00,22:00
2026-01-18,S20,Lina Notreal,Transfer Desk,Gate Control;Transfer Desk;Baggage Services,E,14:00,22:00
2026-01-18,S06,Sara Pretend,Check-in Counter,Check-in Counter;Check-out;Baggage Services,N,22:00,06:00
2026-01-18,S02,Yasmin Draft,Check-out,Check-in Counter;Check-out;Flight Control,N,22:00,06:00
2026-01-18,S18,Hassan Sim,Check Visa,Check Visa;Baggage Services,N,22:00,06:00
2026-01-18,S12,Nadine Stub,Baggage Services,Check Visa;Baggage Services;Transfer Desk,N,22:00,06:00
2026-01-18,S24,Amir Proxy,Gate Control,Gate Control;Transfer Desk,N,22:00,06:00
2026-01-18,S29,Tamer Fiction,Flight Control,Flight Control;Load Control;Transfer Desk,N,22:00,06:00
2026-01-18,S31,Malak Example,Load Control,Flight Control;Load Control,N,22:00,06:00
2026-01-18,S22,Mona Pilotless,Transfer Desk,Gate Control;Transfer Desk,N,22:00,06:00
`;
