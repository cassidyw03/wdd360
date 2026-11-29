<script>
  import { authClient } from "../lib/auth-client.js";

  const session = authClient.useSession();

  async function logout() {
    await authClient.signOut();
    window.location.href = "/login";
  }
</script>

<header>
  <nav>
    <a href="/">Home</a>
    <a href="/notes">Notes</a>

    <div class="user">
      {#if $session.isPending}
        <span></span>
      {:else if $session.data}
        <span>Hi, {$session.data.user.name}</span>
        <button onclick={logout}>Log Out</button>
      {:else}
        <a href="/login">Log In</a>
      {/if}
    </div>
  </nav>
</header>

<style>
  header {
    background: #333;
    color: white;
    padding: 1rem;
    font-size: 1.2em;
  }

  nav {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 2rem;
  }

  nav a {
    color: white;
    text-decoration: none;
  }

  nav a:hover {
    color: #ccc;
  }

  .user {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  button {
    background: none;
    border: 1px solid white;
    color: white;
    padding: 0.4rem 0.8rem;
    border-radius: 4px;
    font-size: 0.9rem;
    cursor: pointer;
  }

  button:hover {
    background: rgba(255, 255, 255, 0.15);
  }
</style>
