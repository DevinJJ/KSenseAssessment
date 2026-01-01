require('dotenv').config();
const { fetchHospitalData, submitRisckScores } = require('./hospitalApi');

const TOTAL_PATIENTS = 50;

//    {
//       "patient_id": "DEMO001",
//       "name": "TestPatient, John",
//       "age": 45,
//       "gender": "M",
//       "blood_pressure": "120/80",
//       "temperature": 98.6,
//       "visit_date": "2024-01-15",
//       "diagnosis": "Sample_Hypertension",
//       "medications": "DemoMed_A 10mg, TestDrug_B 500mg"
//     }

function isValidBP(bp){
    if (typeof bp !== 'string') return false;

    const bpPattern = /^\d{1,3}\/\d{1,3}$/;
    if (!bpPattern.test(bp)) return false;

    return true;

}

function isValidNumber(num){
    if (typeof num !== 'number') return false;
    if (isNaN(Number(num))) return false; 
    return true;
}


function calculateRiskScoreBP(bp) {
    if (!isValidBP(bp)) return 0;
    const [systolic, diastolic] = bp.split('/').map(Number);
    if (systolic >= 140 || diastolic >= 90) return 3;
    if (systolic >= 130 || diastolic >= 80) return 2;
    if (systolic >= 120 || diastolic > 80) return 1;
    return 0;
}

function calculateRiskScoreTemp(temp){
    if (!isValidNumber(temp)) return 0;
    if (temp >= 101) return 2;
    if (temp >= 99.6) return 1;
    return 0;
}

function calculateRiskScoreAge(age){
    if (!isValidNumber(age)) return 0;
    if (age > 65) return 2;
    if (age >= 40) return 1;
    return 0;
}


function calculateRiskScore(patient) {
    let riskScore = 0;
    riskScore += calculateRiskScoreBP(patient.blood_pressure);
    riskScore += calculateRiskScoreTemp(patient.temperature);
    riskScore += calculateRiskScoreAge(patient.age);
    return riskScore;
}


async function fetchAllPatients() {
    let allPatients = [];
    let page = 1;
    const limit = 20;
    hasMore = true;
    while (hasMore){
        const response = await fetchHospitalData(page, limit);
        if (!response.error){
            allPatients = allPatients.concat(response.body.data);
            hasMore = response.body.pagination.hasNext;
            page += 1;
        }

        //await delay(300);
    }

    return allPatients;

}

function generateRiskAssessment() {

    let feverPatients = [];
    let highRiskPatients = [];
    let invalidDatePatients = [];

    fetchAllPatients().then(patients => {
        for (let p of patients){
            if (calculateRiskScore(p) >= 4) {
                highRiskPatients.push(p.patient_id);
            }
            if (isValidNumber(p.temperature) && p.temperature >= 99.6) {
                feverPatients.push(p.patient_id);
            }
            if (!isValidBP(p.blood_pressure) || !isValidNumber(p.temperature) || !isValidNumber(p.age)) {
                invalidDatePatients.push(p.patient_id);
            }
        }

        console.log("Risk Assessment Generated:", feverPatients, highRiskPatients, invalidDatePatients);

        const results = {
            high_risk_patients: highRiskPatients,
            fever_patients: feverPatients,
            data_quality_issues: invalidDatePatients
        };

        submitRisckScores(results);

        return {feverPatients, highRiskPatients, invalidDatePatients};

    })

    
}

console.log("Generating Risk Assessment...");
const riskAssessment = generateRiskAssessment();
console.log("Risk Assessment Generated:", riskAssessment);


