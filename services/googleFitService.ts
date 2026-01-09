
// NOTE: For local development/testing, you'd need a valid Client ID from Google Cloud Console.
const CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"; 

export const initGoogleFitAuth = (onSuccess: (token: string) => void) => {
  if (!(window as any).google) return;

  const client = (window as any).google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: 'https://www.googleapis.com/auth/fitness.activity.read',
    callback: (response: any) => {
      if (response.access_token) {
        sessionStorage.setItem('google_fit_token', response.access_token);
        onSuccess(response.access_token);
      }
    },
  });

  client.requestAccessToken();
};

export const fetchTodaySteps = async (token: string): Promise<number> => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfDay = now.getTime();

  const response = await fetch('https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      aggregateBy: [{
        dataTypeName: "com.google.step_count.delta",
        dataSourceId: "derived:com.google.step_count.delta:com.google.android.gms:estimated_steps"
      }],
      bucketByTime: { durationMillis: 86400000 },
      startTimeMillis: startOfDay,
      endTimeMillis: endOfDay
    })
  });

  if (!response.ok) throw new Error("Failed to fetch steps");

  const data = await response.json();
  // Traverse the complex aggregate response to find the total sum
  let totalSteps = 0;
  if (data.bucket && data.bucket[0].dataset[0].point) {
    data.bucket[0].dataset[0].point.forEach((point: any) => {
      if (point.value && point.value[0]) {
        totalSteps += point.value[0].intVal || 0;
      }
    });
  }

  return totalSteps;
};
