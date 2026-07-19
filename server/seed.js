const bcrypt = require('bcryptjs');
const { dbGet, dbRun } = require('./db');

const seedData = async () => {
  try {
    const existingUser = await dbGet(`SELECT * FROM users WHERE email = ?`, ['patient@aegisvault.org']);
    
    let userId = 'user_demo_001';
    if (!existingUser) {
      const passwordHash = await bcrypt.hash('Password123!', 10);
      await dbRun(
        `INSERT INTO users (id, fullName, email, passwordHash, bloodGroup, emergencyContactName, emergencyContactPhone, allergies, chronicConditions)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          'Alex J. Mercer',
          'patient@aegisvault.org',
          passwordHash,
          'O Negative',
          'Sarah Mercer (Wife)',
          '+1 (555) 948-2041',
          'Penicillin (Anaphylaxis risk), Latex',
          'Type 1 Diabetes Mellitus, Mild Asthma'
        ]
      );
      console.log('Seeded demo user: patient@aegisvault.org / Password123!');
    } else {
      userId = existingUser.id;
    }

    // Check existing records
    const existingRecords = await dbGet(`SELECT COUNT(*) as count FROM records WHERE userId = ?`, [userId]);
    if (existingRecords.count === 0) {
      // Seed pre-loaded records (stored as mock client-side encrypted format with fallback readable plaintext metadata)
      const sampleRecords = [
        {
          id: 'rec_cardio_01',
          title: 'Comprehensive Cardiology ECG & Arrhythmia Report',
          category: 'Lab',
          date: '2026-05-14',
          doctorName: 'Dr. Evelyn Vance, MD',
          facility: 'St. Jude Heart & Vascular Center',
          isCriticalEmergency: 1,
          encryptedPayload: JSON.stringify({
            ciphertext: 'ENCRYPTED_AES_GCM_PAYLOAD_REC1',
            iv: 'sample_iv_001',
            mockContent: {
              diagnosis: 'Sinus rhythm with mild PR interval prolongation. Normal ejection fraction (62%).',
              recommendation: 'Maintain daily 81mg Aspirin and schedule 6-month follow-up. Avoid QT-prolonging antibiotics.',
              vitalStats: { heartRate: '72 bpm', bp: '118/76 mmHg', spo2: '98%' },
              notes: 'Patient exhibits high athletic endurance. Emergency responders note penicillin allergy.'
            }
          })
        },
        {
          id: 'rec_blood_02',
          title: 'Comprehensive Metabolic Panel & HbA1c Lab Test',
          category: 'Lab',
          date: '2026-06-02',
          doctorName: 'Dr. Marcus Thorne',
          facility: 'Quest Diagnostics Regional Lab',
          isCriticalEmergency: 0,
          encryptedPayload: JSON.stringify({
            ciphertext: 'ENCRYPTED_AES_GCM_PAYLOAD_REC2',
            iv: 'sample_iv_002',
            mockContent: {
              hba1c: '6.4% (Controlled Type 1 Diabetes)',
              fastingGlucose: '112 mg/dL',
              kidneyFunction: 'eGFR 94 mL/min/1.73m2 (Normal)',
              notes: 'Insulin sensitivity stable. Continue current basal-bolus regimen.'
            }
          })
        },
        {
          id: 'rec_mri_03',
          title: 'Brain MRI Scan & Neurological Clearance',
          category: 'Imaging',
          date: '2026-03-20',
          doctorName: 'Dr. Aris Thorne, Neurosurgeon',
          facility: 'Metropolitan Imaging Institute',
          isCriticalEmergency: 1,
          encryptedPayload: JSON.stringify({
            ciphertext: 'ENCRYPTED_AES_GCM_PAYLOAD_REC3',
            iv: 'sample_iv_003',
            mockContent: {
              scanType: '3T MRI Brain with/without contrast',
              findings: 'No intracranial hemorrhage, acute ischemia, or mass effect. Ventricles and sulci age-appropriate.',
              impression: 'Unremarkable brain MRI. Cleared for high-impact physical activity.'
            }
          })
        },
        {
          id: 'rec_meds_04',
          title: 'Active Insulin & Emergency Glucagon Prescriptions',
          category: 'Prescription',
          date: '2026-07-01',
          doctorName: 'Dr. Hannah Abbott, Endocrinologist',
          facility: 'City Health Endocrinology',
          isCriticalEmergency: 1,
          encryptedPayload: JSON.stringify({
            ciphertext: 'ENCRYPTED_AES_GCM_PAYLOAD_REC4',
            iv: 'sample_iv_004',
            mockContent: {
              prescriptions: [
                { name: 'Insulin Lispro (Humalog)', dosage: '5-8 units pre-meal subcutaneous' },
                { name: 'Insulin Glargine (Lantus)', dosage: '22 units at bedtime' },
                { name: 'Gvoke Glucagon Auto-Injector', dosage: '1mg/0.2mL for severe hypoglycemia' },
                { name: 'Albuterol HFA Inhaler', dosage: '2 puffs q4h PRN for wheezing' }
              ],
              emergencyNote: 'In case of severe confusion or unconsciousness, administer Glucagon Auto-Injector and check blood glucose immediately.'
            }
          })
        }
      ];

      for (const rec of sampleRecords) {
        await dbRun(
          `INSERT INTO records (id, userId, title, category, date, doctorName, facility, isCriticalEmergency, encryptedPayload)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [rec.id, userId, rec.title, rec.category, rec.date, rec.doctorName, rec.facility, rec.isCriticalEmergency, rec.encryptedPayload]
        );
      }
      console.log('Seeded sample medical records.');
    }

    // Seed an initial audit log entry
    const existingAudit = await dbGet(`SELECT COUNT(*) as count FROM audit_logs WHERE userId = ?`, [userId]);
    if (existingAudit.count === 0) {
      await dbRun(
        `INSERT INTO audit_logs (id, userId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'audit_init_001',
          userId,
          'ACCOUNT_INITIALIZED',
          'PATIENT',
          'Alex J. Mercer',
          'AegisVault Web Core',
          '127.0.0.1',
          'AegisVault Cryptographic Client v1.0',
          'Vault initialization complete with 256-bit AES-GCM encryption enabled.'
        ]
      );
    }
  } catch (err) {
    console.error('Error seeding data:', err);
  }
};

module.exports = seedData;
