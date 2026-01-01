

export async function fetchHospitalData(page, limit) {
    const response = await fetch(`https://assessment.ksensetech.com/api/patients?page=${page}&limit=${limit}`, {
      method: 'GET',
      headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.API_KEY
      }
    });

    //console.log("Response:", response);

    if (!response.ok)  return { error: true, status: response.status, message: response.statusText };

    return { error: false, body: await response.json() };


    // .then(async response => {
    //   console.log(response);
    //   if (!response.ok) {
    //      return { error: true, status: response.status, message: response.statusText };
    //   }
    //   return { error: false, data: await response.json() };
    // })
}


export function submitRisckScores(riskScores) {
  fetch('https://assessment.ksensetech.com/api/submit-assessment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.API_KEY
    },
    body: JSON.stringify(riskScores)
  })
  .then(response => response.json())
  .then(data => {
    console.log('Assessment Results:', data);
  });
}