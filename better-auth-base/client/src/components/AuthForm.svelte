<script>
  import { authClient } from "../lib/auth-client.js";

  let mode = $state("login");
  let name = $state("");
  let email = $state("");
  let password = $state("");
  let loading = $state(false);
  let error = $state("");

  async function handleSubmit(event) {
    event.preventDefault();
    loading = true;
    error = "";

    const result =
      mode === "login"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ name, email, password });

    loading = false;

    if (result.error) {
      error = result.error.message || "Something went wrong";
      return;
    }

    window.location.href = "/notes";
  }

  function switchMode() {
    mode = mode === "login" ? "register" : "login";
    error = "";
  }
</script>

<div class="auth-container">
  <h1>{mode === "login" ? "Log In" : "Create an Account"}</h1>

  {#if error}
    <p class="error">{error}</p>
  {/if}

  <form onsubmit={handleSubmit}>
    {#if mode === "register"}
      <label>
        Name
        <input type="text" bind:value={name} required autocomplete="name" />
      </label>
    {/if}

    <label>
      Email
      <input type="email" bind:value={email} required autocomplete="email" />
    </label>

    <label>
      Password
      <input
        type="password"
        bind:value={password}
        required
        minlength="8"
        autocomplete={mode === "login" ? "current-password" : "new-password"}
      />
    </label>

    <button type="submit" disabled={loading}>
      {#if loading}
        Please wait...
      {:else}
        {mode === "login" ? "Log In" : "Sign Up"}
      {/if}
    </button>
  </form>

  <p class="switch">
    {mode === "login" ? "Don't have an account?" : "Already have an account?"}
    <button type="button" class="link" onclick={switchMode}>
      {mode === "login" ? "Sign up" : "Log in"}
    </button>
  </p>
</div>

<style>
  .auth-container {
    max-width: 400px;
    margin: 3rem auto;
    padding: 2rem;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  h1 {
    margin-top: 0;
    color: #333;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-weight: 500;
  }

  input {
    padding: 0.75rem;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 1rem;
  }

  input:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
  }

  button[type="submit"] {
    padding: 0.75rem;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
  }

  button[type="submit"]:hover:not(:disabled) {
    background: #0056b3;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .error {
    color: #dc3545;
    background: #f8d7da;
    padding: 0.75rem;
    border-radius: 4px;
  }

  .switch {
    margin-bottom: 0;
    text-align: center;
  }

  .link {
    background: none;
    border: none;
    color: #007bff;
    cursor: pointer;
    font-size: 1rem;
    padding: 0;
    text-decoration: underline;
  }
</style>
