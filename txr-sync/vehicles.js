// TXR 2025. Local lookups only. Factual IDs and parameters from TXR25 Info v1.3.0
// https://ddm999.github.io/txr25info/raw/  (CarData, CarParameter, EngineParameter,
// CarEngineReplacementData, TuneSet and RivalInfo.BattleConditionInfo).
// CarNameId is exact. A Custom car is not interchangeable with its base model.
(function(){
"use strict";
const parts=["PowerUnit","IntakeSystem","ExhaustSystem","Transmission","Clutch","Suspension","Brake","Body","FrontTire","RearTire","LSD","Nitro"];
// Display name, base make, drivetrain, engine, intake, engine code, turbo threshold,
// then optional factory preset (one level per part above) or demo designation.
const cars={
 "AE86L":["Corolla Levin (AE86L)","Toyota","FR","Straight4","NA","4A_GEU",5],
 "AE86LCuGA":["Corolla Levin (AE86L) · Rolling Gal No. 1","Toyota","FR","Straight4","NA","4A_GEU",5,"532225535501"],
 "AE86LCuRM":["Corolla Levin (AE86L) · Rolling Master","Toyota","FR","Straight4","NA","4A_GEU",5,"211111555500"],
 "AE86T":["Sprinter Trueno (AE86T)","Toyota","FR","Straight4","NA","4A_GEU",5],
 "AE86TCuRG":["Sprinter Trueno (AE86T) · Rolling Guy No. 1","Toyota","FR","Straight4","NA","4A_GEU",5,"111111515500"],
 "AP1":["S2000 (AP1)","Honda","FR","Straight4","NA","F20C",5],
 "AP1CuRW":["S2000 (AP1) · Rumored Writer","Honda","FR","Straight4","NA","F20C",5,"555444545531"],
 "AP1EpOD":["S2000 (AP1) · Lucifer","Honda","FR","Straight4","NA","F20C",5,"555444545531"],
 "BCNR33":["Skyline GT-R (BCNR33)","Nissan","4WD","Straight6","Turbo","RB26DETT",0],
 "BCNR33CuSI":["Skyline GT-R (BCNR33) · Polaris","Nissan","4WD","Straight6","Turbo","RB26DETT",0,"000005505500"],
 "BCNR33CuSI2":["Skyline GT-R (BCNR33) · Polaris","Nissan","4WD","Straight6","Turbo","RB26DETT",0,"000005545501"],
 "BK3P":["Axela (BK3P)","Mazda","FF","Straight4","NA","L3_VE",5],
 "BK3PCuPG":["Axela (BK3P) · Playful Gentleman","Mazda","FF","Straight4","NA","L3_VE",5,"321112515530"],
 "BNR32":["Skyline GT-R (BNR32)","Nissan","4WD","Straight6","Turbo","RB26DETT",0],
 "BNR32CuCM":["Skyline GT-R (BNR32) · Plamos","Nissan","4WD","Straight6","Turbo","RB26DETT",0,"855555555532"],
 "BNR32EpDG":["Skyline GT-R (BNR32) · Dawn Garnet","Nissan","4WD","Straight6","Turbo","RB26DETT",0,"644444555533"],
 "BNR34":["Skyline GT-R (BNR34)","Nissan","4WD","Straight6","Turbo","RB26DETT",0],
 "BNR34CuEM":["Skyline GT-R (BNR34) · Unrivaled Emperor","Nissan","4WD","V6","Turbo","VR38DETT",0,"955555555533"],
 "BNR34CuKO":["Skyline GT-R (BNR34) · Iron R","Nissan","4WD","Straight6","Turbo","RB26DETT",0,"544444545531"],
 "BNR34CuZE":["Skyline GT-R (BNR34) · Record:0","Nissan","4WD","Straight6","Turbo","RB26DETT",0,"955555555533"],
 "BPFJ3R":["3 Fastback (BPFJ3R)","Mazda","4WD","Straight4","NA","PE_VPH",5],
 "BPFJ3RCuGS":["3 Fastback (BPFJ3R) · Shuwa Shuwa","Mazda","4WD","Straight4","NA","PE_VPH",5,"833335545533"],
 "CL7":["Accord Euro R (CL7)","Honda","FF","Straight4","NA","K20A",5],
 "CP9A":["Lancer Evo V (CP9A)","Mitsubishi","4WD","Straight4","Turbo","4G63_T",0],
 "CZ4A":["Lancer Evo X (CZ4A)","Mitsubishi","4WD","Straight4","Turbo","4B11",0],
 "CZ4ACuCM":["Lancer Evo X (CZ4A) · Crazy Monkey","Mitsubishi","4WD","Straight4","Turbo","4B11",0,"544444545531"],
 "CZ4ACuSB":["Lancer Evo X (CZ4A) · Skull Bullet","Mitsubishi","4WD","Straight4","Turbo","4B11",0,"855555555532"],
 "CZ4ACuSE":["Lancer Evo X (CZ4A) · Sandstorm Emperor","Mitsubishi","4WD","Straight4","Turbo","4B11",0,"544444545531"],
 "CZ4ACuXN":["Lancer Evo X (CZ4A) · Record:x","Mitsubishi","4WD","Straight4","Turbo","4B11",0,"966555555533"],
 "DB06":["GR Supra (DB06)","Toyota","FR","Straight6","Turbo","B58B30B",0],
 "DB06CuIN":["GR Supra (DB06) · The Bastard","Toyota","FR","Straight6","Turbo","B58B30B",0,"644445545532"],
 "DB06CuTS":["GR Supra (DB06) · Mr.kawagoe","Toyota","FR","Straight6","Turbo","B58B30B",0,"966555555532"],
 "DC2":["Integra Type R (DC2)","Honda","FF","Straight4","NA","B18C",5],
 "DC5":["Integra Type R (DC5)","Honda","FF","Straight4","NA","K20A",5],
 "DK4A":["Eclipse GT (DK4A)","Mitsubishi","FF","V6","NA","E_6G72",5],
 "DK4ACuWF":["Eclipse GT (DK4A) · White Fairy","Mitsubishi","FF","V6","NA","E_6G72",5,"000003525531"],
 "DK5AW":["CX-3 (DK5AW)","Mazda","4WD","Straight4","Turbo","E_S5-DPTS",0],
 "EA21R":["Cappuccino (EA21R)","Suzuki","FR","Straight3","Turbo","K6A",0],
 "EA21RCuDR":["Cappuccino (EA21R) · Devil Road Run!","Suzuki","FR","Straight3","Turbo","K6A",0,"644332535531"],
 "EK9":["Civic Type R (EK9)","Honda","FF","Straight4","NA","B16B",5],
 "FC3S":["Savanna RX-7 Infini (FC3S) ’90","Mazda","FR","RE","Turbo","13B",0],
 "FD3S":["RX-7 Type RZ (FD3S)","Mazda","FR","RE","Turbo","13B_REW",0],
 "FD3SCuDF":["RX-7 Type RZ (FD3S) · Dirty Fox","Mazda","FR","RE","Turbo","13B_REW",0,"433433545521"],
 "FD3SCuSN":["RX-7 Type RZ (FD3S) · Silver Nobleman","Mazda","FR","RE","Turbo","13B_REW",0,"966555555532"],
 "FD3SCuTG":["RX-7 Type RZ (FD3S) · Tailgunner","Mazda","FR","RE","Turbo","13B_REW",0,"744224555532"],
 "FD3SCuWC":["RX-7 Type RZ (FD3S) · White Charisma","Mazda","FR","RE","Turbo","13B_REW",0,"966555555532"],
 "FK2":["Civic Type R (FK2)","Honda","FF","Straight4","Turbo","K20C",0],
 "FL5":["Civic Type R (FL5)","Honda","FF","Straight4","Turbo","K20C",0],
 "GC8":["Impreza WRX STi (GC8)","Subaru","4WD","Flat4","Turbo","EJ20",0],
 "GCZ32":["Fairlady Z (GCZ32)","Nissan","FR","V6","Turbo","E_VG30DETT",0],
 "GCZ32CuKH":["Fairlady Z (GCZ32) · Golden Z","Nissan","FR","V6","Turbo","E_VG30DETT",0,"654433535531"],
 "GCZ32CuSA":["Fairlady Z (GCZ32) · Midnight Plamo","Nissan","FR","V6","Turbo","E_VG30DETT",0,"965555555532"],
 "GD3":["Fit (GD3)","Honda","FF","Straight4","NA","L15A",5],
 "GDBA":["Impreza WRX STi (GDBA)","Subaru","4WD","Flat4","Turbo","EJ20",0],
 "GDBAEpDS":["Impreza WRX STi (GDBA) · Deep Blue Sniper","Subaru","4WD","Flat4","Turbo","EJ20",0,"744444555533"],
 "GDBC":["Impreza WRX STi (GDBC)","Subaru","4WD","Flat4","Turbo","EJ20",0],
 "GDBF":["Impreza WRX STi (GDBF)","Subaru","4WD","Flat4","Turbo","E_EJ20",0],
 "GDBFCuLC":["Impreza WRX STi (GDBF) · Lightspeed Courier","Subaru","4WD","Flat4","Turbo","E_EJ20",0,"966555555532"],
 "GG3S":["Atenza (GG3S)","Mazda","FF","Straight4","NA","L3_VE",5],
 "GGH35W":["Vellfire (GGH35W)","Toyota","4WD","V6","NA","E_2GR-FE",5],
 "GRS184":["Crown (GRS184)","Toyota","FR","V6","NA","E_2GR-FSE",5],
 "GRS184CuSR":["Crown (GRS184) · Sports Slayer","Toyota","FR","V6","NA","E_2GR-FSE",5,"544335545532"],
 "GRX133":["Mark X 350RDS (GRX133)","Toyota","FR","V6","NA","E_2GR-FSE",5],
 "GSJ15W":["FJ Cruiser (GSJ15W)","Toyota","4WD","V6","NA","E_1GR-FE",5],
 "GXPA16":["GR Yaris (GXPA16)","Toyota","4WD","Straight3","Turbo","G16E_GTS",0],
 "GXPA16CuSA":["GR Yaris (GXPA16) · Ms.yokohama","Toyota","4WD","Straight3","Turbo","G16E_GTS",0,"966555555532"],
 "HA36S":["Alto Works (HA36S)","Suzuki","4WD","Straight3","Turbo","E_R06A",0],
 "JB7":["Life (JB7)","Honda","FF","Straight3","Turbo","P07A",0],
 "JW5":["S660 (JW5)","Honda","MR","Straight3","Turbo","S07A",0],
 "JW5EpSU":["S660 (JW5) · Surfing Umibozu","Honda","MR","Straight4","NA","B18C",5,"533333355533"],
 "JZA70":["Supra (JZA70)","Toyota","FR","Straight6","Turbo","E_1JZ-GTE",0],
 "JZA70CuFM":["Supra (JZA70) · Snake Holic","Toyota","FR","Straight6","Turbo","E_1JZ-GTE",0,"955555555532"],
 "JZA70CuTU":["Supra (JZA70) · Weekly Tuesday","Toyota","FR","Straight6","Turbo","E_1JZ-GTE",0,"966555555532"],
 "JZA80":["Supra (JZA80)","Toyota","FR","Straight6","Turbo","2JZ_GTE",0],
 "JZA80CuDeFT":["Supra (JZA80) · Flower Taro","Toyota","FR","Straight6","Turbo","2JZ_GTE",0,"966555555533"],
 "JZA80CuNA":["Supra (JZA80) · Namahage","Toyota","FR","Straight6","Turbo","2JZ_GTE",0,"633444555532"],
 "JZA80CuSH":["Supra (JZA80) · Shadow Eyes","Toyota","FR","Straight6","Turbo","2JZ_GTE",0,"754444545532"],
 "JZA80CuSN":["Supra (JZA80) · Revenge Eyes","Toyota","FR","Straight6","Turbo","B58B30B",0,"966555555533"],
 "JZA80CuST":["Supra (JZA80) · Steel Heart","Toyota","FR","Straight6","Turbo","2JZ_GTE",0,"555444545531"],
 "JZA80DeBO":["Supra (JZA80) · Bomex Racing Gt Concept V001","Toyota","FR","Straight6","Turbo","2JZ_GTE",0,"demo"],
 "JZX100":["Chaser (JZX100)","Toyota","FR","Straight6","Turbo","1JZ_GTE",0],
 "JZX100CuIT":["Chaser (JZX100) · Ittetsu","Toyota","FR","Straight6","Turbo","1JZ_GTE",0,"955555555532"],
 "KPGC10":["Skyline GT-R (KPGC10)","Nissan","FR","Straight6","NA","E_S20",5],
 "KPGC10EpBP":["Skyline GT-R (KPGC10) · Vanishing Point","Nissan","FR","V6","NA","E_S20",5,"955555555533"],
 "KR52V":["TownAce (KR52V)","Toyota","4WD","Straight4","NA","7K-E",5],
 "KRPS13":["180SX (KRPS13)","Nissan","FR","Straight4","Turbo","SR20DET",0],
 "L152S":["Move Custom (L152S)","Daihatsu","FF","Straight4","Turbo","JB_DET",0],
 "LA400K":["Copen Cero (LA400K)","Daihatsu","FF","Straight3","Turbo","KF",0],
 "LA400KCuGL":["Copen Cero (LA400K) · Gold License","Daihatsu","FF","Straight3","Turbo","KF",0,"855555555532"],
 "LA400KCuTD":["Copen Cero (LA400K) · Trance Drive","Daihatsu","FF","Straight4","Turbo","SR20DET",0,"000005505500"],
 "LFA10":["LFA (LFA10)","Lexus","FR","V10","NA","1LR-GUE",5],
 "LFA10CuCD":["LFA (LFA10) · Cyber Lfa","Lexus","FR","V10","NA","1LR-GUE",5,"855555555532"],
 "MH21S":["Wagon R (MH21S)","Suzuki","FF","Straight3","Turbo","K6A",0],
 "NA2":["NSX (NA2)","Honda","MR","V6","NA","C32B",5],
 "NA2CuDeLB":["NSX (NA2) · Loyal Butler","Honda","MR","V6","NA","C32B",5,"643335535532"],
 "NA2CuLD":["NSX (NA2) · Nightmare","Honda","MR","V6","NA","C32B",5,"433322555522"],
 "NA2DeRK":["NSX (NA2) · Routeks Body Kit Na2","Honda","MR","V6","NA","C32B",5,"demo"],
 "NA2M":["NSX-R (NA2M)","Honda","MR","V6","NA","C32B",5],
 "NA8C":["Eunos Roadster (NA8C)","Mazda","FR","Straight4","NA","BP_ZE_RS",5],
 "NB8C":["Roadster (NB8C)","Mazda","FR","Straight4","NA","BP_VE_RS",5],
 "NC1":["NSX (NC1)","Honda","4WD","V6","Turbo","JNC",0],
 "NC1CuRE":["NSX (NC1) · The Legend","Honda","4WD","V6","Turbo","JNC",0,"966555555532"],
 "NC1M":["NSX Type S (NC1M)","Honda","4WD","V6","Turbo","JNC",0],
 "NC1MCuFM":["NSX Type S (NC1M) · Prince","Honda","4WD","V6","Turbo","JNC",0,"855555535532"],
 "NC1MCuFW":["NSX Type S (NC1M) · Princess","Honda","4WD","V6","Turbo","JNC",0,"855555535532"],
 "NCP31":["bB Z X (NCP31)","Toyota","FF","Straight4","NA","1NZ_FE",5],
 "NCP31CuHG":["bB Z X (NCP31) · Return To Origin","Toyota","FF","Straight4","Turbo","SR20DET",0,"855555555531"],
 "ND5RC":["Roadster (ND5RC)","Mazda","FR","Straight4","NA","P5_VP_RS",5],
 "PP1":["Beat (PP1)","Honda","MR","Straight3","NA","E07A",5],
 "PS13":["Silvia (PS13)","Nissan","FR","Straight4","Turbo","SR20DET",0],
 "R35":["GT-R (R35)","Nissan","4WD","V6","Turbo","VR38DETT",0],
 "R35M":["GT-R (R35M)","Nissan","4WD","V6","Turbo","VR38DETT",0],
 "R35M2":["GT-R (R35M2)","Nissan","4WD","V6","Turbo","VR38DETT",0],
 "R35MCuEX":["GT-R (R35M) · Rex Ex Machina","Nissan","FR","V6","Turbo","VR38DETT",0,"222225555532"],
 "R35MCuSI":["GT-R (R35M) · Eternal Polaris","Nissan","4WD","V6","Turbo","VR38DETT",0,"422223535532"],
 "RZ34":["Fairlady Z (RZ34)","Nissan","FR","V6","Turbo","VR30DDTT",0],
 "RZ34CuMD":["Fairlady Z (RZ34) · Money Dream","Nissan","FR","V6","Turbo","VR30DDTT",0,"444444555532"],
 "S14":["Silvia (S14)","Nissan","FR","Straight4","Turbo","SR20DET",0],
 "S15":["Silvia (S15)","Nissan","FR","Straight4","Turbo","SR20DET",0],
 "S30":["Fairlady 240Z (S30)","Nissan","FR","Straight6","NA","L24",5],
 "S30CuUN":["Fairlady 240Z (S30) · Unknown","Nissan","FR","V6","Turbo","VR38DETT",0,"633335555533"],
 "S30CuWN":["Fairlady 240Z (S30) · Fairlady 240z (hs30s) '71","Nissan","FR","Straight6","NA","L24",5,"965555555532"],
 "S30CuWN2":["Fairlady 240Z (S30) · Fairlady 240z (hs30s) '71","Nissan","FR","Straight6","NA","L24",5,"966225555532"],
 "SE3P":["RX-8 Type S (SE3P) ’03","Mazda","FR","RE","NA","13B_MSP",5],
 "SE3PCuMA":["RX-8 (SE3P) · Gloomy Angel","Mazda","FR","RE","NA","13B_MSP",5,"855555555531"],
 "SE3PCuMC":["RX-8 (SE3P) · Midnight Cinderella","Mazda","FR","RE","NA","13B_MSP",5,"432222515501"],
 "UCF31":["Celsior (UCF31)","Toyota","FR","V8","NA","E_3UZ-FE",5],
 "URZ100":["LC500 (URZ100)","Lexus","FR","V6","NA","2UR_GSE",5],
 "USC10":["RC F (USC10)","Lexus","FR","V8","NA","2UR_GSE",5],
 "VAB":["WRX STI (VAB)","Subaru","4WD","Flat4","Turbo","EJ20",0],
 "VABCuCD":["WRX STI (VAB) · Crimson Devil","Subaru","4WD","Flat4","Turbo","EJ20",0,"855555555532"],
 "VABCuDeCD":["WRX STI (VAB) · Chic Dash","Subaru","4WD","Flat4","Turbo","EJ20",0,"644444555533"],
 "VABCuYT":["WRX STI (VAB) · Yami Tengu","Subaru","4WD","Flat4","Turbo","EJ20",0,"222111115501"],
 "VABDeDA":["WRX STI (VAB) · Wrx Sti Electrico","Subaru","4WD","Flat4","Turbo","EJ20",0,"demo"],
 "VBH":["WRX S4 (VBH)","Subaru","4WD","Flat4","Turbo","FA24",0],
 "VBHCuPL":["WRX S4 (VBH) · Wailing Pluto","Subaru","4WD","Flat4","Turbo","FA24",0,"966555555532"],
 "VBHCuTL":["WRX S4 (VBH) · Tornado Of Love","Subaru","4WD","Flat4","Turbo","FA24",0,"644445545531"],
 "VMG":["Levorg (VMG)","Subaru","4WD","Flat4","Turbo","FA20",0],
 "VMGCuKD":["Levorg (VMG) · Kurenai Doz","Subaru","4WD","Flat4","Turbo","FA20",0,"000000535500"],
 "VMGCuKH":["Levorg (VMG) · Konjiki Hannya","Subaru","4WD","Flat4","Turbo","FA20",0,"000000535500"],
 "VMGCuKO":["Levorg (VMG) · Kurogane Okina","Subaru","4WD","Flat4","Turbo","FA20",0,"211111515521"],
 "VNH":["Levorg STI (VNH)","Subaru","4WD","Flat4","Turbo","FA24",0],
 "XZU402":["Dyna (XZU402)","Toyota","FR","Straight4","NA","S05C",5],
 "Z16A":["GTO (Z16A)","Mitsubishi","4WD","V6","Turbo","E_6G72",0],
 "Z16ACuDS":["GTO (Z16A) · Dying Star","Mitsubishi","4WD","V6","Turbo","E_6G72",0,"654555555532"],
 "Z16ACuON":["GTO (Z16A) · Record:01","Mitsubishi","FR","V6","Turbo","CY25E",5,"966555555533"],
 "Z16ACuSK":["GTO (Z16A) · Spirit Kiriko","Mitsubishi","4WD","V6","Turbo","E_6G72",0,"966555555532"],
 "Z33":["Fairlady Z (Z33)","Nissan","FR","V6","NA","VQ35DE_NEO",5],
 "Z33CuKD":["Fairlady Z (Z33) · Crimson Z","Nissan","FR","V6","NA","VQ35DE_NEO",5,"755553545531"],
 "Z33EpSC":["Fairlady Z (Z33) · Silent Cassiopeia","Nissan","FR","V6","NA","VQ35DE_NEO",5,"855555555533"],
 "Z34":["Fairlady Z (Z34)","Nissan","FR","V6","NA","VQ37VHR",5],
 "Z34CuMR":["Fairlady Z (Z34) · Midnight Rose","Nissan","FR","V6","NA","VQ37VHR",5,"211335535501"],
 "ZC33S":["Swift Sport (ZC33S)","Suzuki","FF","Straight4","Turbo","K14C",0],
 "ZC6":["BRZ (ZC6)","Subaru","FR","Flat4","NA","FA20",5],
 "ZC6CuJA":["BRZ (ZC6) · Jackknife","Subaru","FR","Flat4","NA","FA20",5,"211111535500"],
 "ZC6EpUR":["BRZ (ZC6) · Ryoma","Subaru","FR","Flat4","NA","FA20",5,"755554545533"],
 "ZD8":["BRZ (ZD8)","Subaru","FR","Flat4","NA","FA24",5],
 "ZD8CuDW":["BRZ (ZD8) · Chiritsumo","Subaru","FR","Flat4","NA","FA24",5,"422222525521"],
 "ZD8CuTR":["BRZ (ZD8) · Thunder Road","Subaru","FR","Flat4","NA","FA24",5,"755445555532"],
 "ZD8EpHY2":["BRZ (ZD8) · Hydro Drift Ninja Clone","Subaru","FR","Flat4","NA","FA24",5,"966555555533"],
 "ZN6":["86 (ZN6)","Toyota","FR","Flat4","NA","FA20",5],
 "ZN6CuBH":["86 (ZN6) · Bloodhound","Toyota","FR","Straight6","Turbo","2JZ_GTE",0,"111111515500"],
 "ZN6CuRG":["86 (ZN6) · Roulette Guy No. 1","Toyota","FR","Flat4","NA","FA20",5,"321001525500"],
 "ZN6CuRG2":["86 (ZN6) · Roulette Guy No. 2","Toyota","FR","Flat4","NA","FA20",5,"321001525500"],
 "ZN6EpV3":["86 (ZN6) · Roulette Guy V3","Toyota","FR","Flat4","NA","FA20",5,"966555555533"],
 "ZN8":["GR86 (ZN8)","Toyota","FR","Flat4","NA","FA24",5],
 "ZN8CuRS":["GR86 (ZN8) · Rising Seaman","Toyota","FR","Flat4","NA","FA24",5,"644555555531"],
 "ZN8CuRZ":["GR86 (ZN8) · Return Of Zoro","Toyota","FR","Flat4","NA","FA24",5,"844445555532"]
};
const swaps={
 EgRp_2JZ_GTE:["Straight6","Turbo","2JZ_GTE",0],
 EgRp_20B:["RE","Turbo","20B",0],
 EgRp_RB26DETT:["Straight6","Turbo","RB26DETT",0],
 EgRp_JNC:["V6","Turbo","JNC",0],
 EgRp_VR38DETT:["V6","Turbo","VR38DETT",0],
 "EgRp_1LR-GUE":["V10","NA","1LR-GUE",5]
};
const models={1:"NCP31",3:"GRX133",7:"KRPS13",12:"HA36S",20:"Z33",25:"LA400K",35:"RZ34",36:"GXPA16",44:"S30",45:"FD3S",51:"FL5"};
const areas={4:"Osaka_Naniwa",8:"Kagawa_Kagawa",29:"Kumamoto_Kumamoto",42:"Kanagawa_Yokohama",46:"Fukushima_Iwaki",50:"Shiga_Shiga"};
const known=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
const validId=s=>typeof s==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(s)&&!["None","Num","Invalid"].includes(s);
const level=n=>n===0?"Normal":"Lv. "+n;
function describeVehicle(raw){
 if(!raw||!validId(raw.id))return null;
 const id=raw.id,spec=known(cars,id),[label,make,drive,,,,,preset]=spec||[];
 const name=spec?make+" "+label:id;
 const custom=!!preset&&preset!=="demo";
 const plate=validId(raw.plate)?raw.plate:null;
 const area=plate?.split("_").pop()||null;
 const tune={};
 for(const [i,k] of parts.entries()){
   const n=raw.tune?.[k];
   if(custom)tune[k]=Number(preset[i]);
   else if(Number.isInteger(n)&&n>=0&&n<=10)tune[k]=n
 }
 const power=tune.PowerUnit;
 const motor=raw.swapped===true?known(swaps,raw.engineId):raw.swapped===false||raw.engineId===id?spec?.slice(3,7):undefined;
 const [kind,baseIntake,engine,turbo]=motor||[];
 const intake=!turbo?baseIntake:power===undefined?undefined:power>=turbo?"Turbo":baseIntake;
 const checks={};
 // A missing value stays unresolved. It must never count as a stock part or a match.
 function check(ids,pass,actual){
   if(typeof pass!=="boolean")return;
   for(const no of ids)checks[no]={pass,actual}
 }
 for(const [no,model] of Object.entries(models))check([no],id===model,name);
 if(plate)for(const [no,place] of Object.entries(areas))check([no],plate===place,"Πινακίδα "+area);
 if(drive){
   check([17,58],drive==="FR",drive);
   check([27],drive==="4WD",drive);
   check([33],drive==="FF",drive)
 }
 if(spec)check([40],!preset&&make==="Mitsubishi",custom?"Custom · "+make:make);
 if(kind)check([15],kind==="RE",engine+" · "+kind);
 if(intake)check([41],intake==="NA",intake);
 if(tune.Nitro!==undefined)check([6,47,53,63],tune.Nitro===0,"Nitro "+level(tune.Nitro));
 if(tune.Body!==undefined)check([23],tune.Body>=2,"Body "+level(tune.Body));
 if(tune.Brake!==undefined)check([59],tune.Brake===0,"Brake "+level(tune.Brake));
 const changes=parts.filter(k=>tune[k]>0);
 if(custom||raw.swapped===true||changes.length)
   check([19,54],false,custom?"Έκδοση Custom":raw.swapped?"Αλλαγμένος κινητήρας":changes.map(k=>k+" "+level(tune[k])).join(", "));
 else if(spec&&!preset&&raw.swapped===false&&parts.every(k=>tune[k]===0))check([19,54],true,"Εργοστασιακό tuning");
 const {front,rear,aero,neon,paint,aura,vinyl}=raw;
 if(Number.isInteger(front)&&Number.isInteger(rear)&&(front<0)===(rear<0))
   check([52],front<0,"Ύψος "+front+" / "+rear);
 check([14],neon,neon?"Neon ενεργό":"Χωρίς Neon");
 check([18,24],aero,aero?"Με Aero":"Χωρίς αλλαγή Aero");
 check([28],paint,paint?"Custom Color":"Εργοστασιακό χρώμα");
 check([62],aura,aura?"Ενεργή αύρα":"Χωρίς αύρα");
 if(vinyl){
   for(const [no,code,title] of [[30,"CamouflageColoredAnimal1","Leopard"],[43,"Team025","INFINITY"],[49,"Team006","DESIRE"]]){
     const found=vinyl.ids.includes(code);
     if(found||vinyl.complete)check([no],found,(found?"Έχεις ":"Λείπει ")+title)
   }
   if(vinyl.count>=20||vinyl.complete)check([48],vinyl.count>=20,vinyl.count+" / 20 vinyls")
 }
 return {id,name,area,drive,kind,engine,intake,custom,tune,front,rear,aero,neon,paint,aura,vinyls:vinyl?.complete?vinyl.count:undefined,checks}
}
if(typeof module!=="undefined"&&module.exports)module.exports=describeVehicle;
else window.describeTXRVehicle=describeVehicle;
})();
