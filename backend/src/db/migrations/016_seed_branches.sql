-- 016_seed_branches.sql

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Wuse Branch',    '12 Wuse Zone 5, Abuja, FCT',   1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Maitama Branch', '4 Maitama Close, Abuja, FCT',   1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Garki Branch',   '7 Garki Area 11, Abuja, FCT',   1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Ikeja Branch',   '23 Allen Avenue, Lagos', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'VI Branch',      '15 Adeola Odeku St, Lagos', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Yaba Branch',    '32 Commercial Avenue, Yaba, Lagos', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Lekki Branch',   '14 Admiralty Way, Lekki Phase 1, Lagos', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Surulere Branch','55 Adeniran Ogunsanya St, Surulere, Lagos', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Port Harcourt Main Branch', '10 Aba Road, Port Harcourt, Rivers', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'GRA Port Harcourt Branch',  '22 Tombia Street, GRA Phase 2, Port Harcourt, Rivers', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Kano Main Branch', '44 Murtala Mohammed Way, Kano, Kano', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Asaba Branch',     '18 Nnebisi Road, Asaba, Delta', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Enugu Branch',     '9 Okpara Avenue, Enugu, Enugu', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Ibadan Branch',    '21 Ring Road, Ibadan, Oyo', 1);

INSERT INTO branches (id, name, address, is_active)
VALUES (SYS_GUID(), 'Uyo Branch',       '33 Oron Road, Uyo, Akwa Ibom', 1);

COMMIT;
