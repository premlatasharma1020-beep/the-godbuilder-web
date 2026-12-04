const form = document.querySelector('#delete-account-form');
const status = document.querySelector('#deletion-status');

if (window.self !== window.top) {
  document.body.textContent = 'Open The GodBuilder account deletion page in its own browser tab to continue.';
  throw new Error('The account deletion page cannot run in an embedded frame.');
}

form.hidden = false;

function setStatus(message, isError = false) {
  status.textContent = message;
  status.dataset.state = isError ? 'error' : 'info';
}

function setBusy(busy) {
  for (const control of form.elements) control.disabled = busy;
  form.querySelector('[type="submit"]').textContent = busy ? 'DELETING…' : 'DELETE ACCOUNT';
}

async function responseJson(response) {
  return response.json().catch(() => ({}));
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const values = new FormData(form);
  const email = String(values.get('email') || '').trim();
  const password = String(values.get('password') || '');
  const confirmation = String(values.get('confirmation') || '').trim();
  if (!email || !password) return setStatus('Enter the email and password for the account you want to delete.', true);
  if (confirmation !== 'DELETE') return setStatus('Type DELETE exactly to confirm account removal.', true);

  const config = window.APP_CONFIG;
  const baseUrl = String(config?.supabaseUrl || '').replace(/\/$/, '');
  const publicKey = String(config?.supabasePublishableKey || '');
  if (!baseUrl || !publicKey) return setStatus('Account services are unavailable right now. Try again later or email the privacy contact.', true);

  setBusy(true);
  setStatus('Verifying the account and submitting the deletion request…');
  try {
    const authResponse = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: publicKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const auth = await responseJson(authResponse);
    if (!authResponse.ok || !auth.access_token || !auth.user?.id) {
      throw new Error('Could not verify that email and password. Check them or reset the password, then try again.');
    }

    const deletionResponse = await fetch(`${baseUrl}/rest/v1/rpc/delete_my_account`, {
      method: 'POST',
      headers: { apikey: publicKey, Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json' },
      body: '{}'
    });
    const deleted = await responseJson(deletionResponse);
    if (!deletionResponse.ok || deleted !== true) {
      const message = typeof deleted?.message === 'string' ? deleted.message : '';
      throw new Error(message || 'The account could not be deleted. Try again or contact the privacy email.');
    }

    localStorage.removeItem('gbWebSession');
    localStorage.removeItem(`gbPendingRecommendedPlan:${auth.user.id}`);
    localStorage.removeItem(`gbActiveWorkout:${auth.user.id}`);
    localStorage.removeItem('gbNutritionTimeZone');
    form.reset();
    setStatus('Your The GodBuilder account and synced app records have been deleted. You can close this page.');
    form.hidden = true;
  } catch (error) {
    setStatus(error?.message || 'The deletion request failed. Check your connection and try again.', true);
  } finally {
    if (!form.hidden) setBusy(false);
  }
});
