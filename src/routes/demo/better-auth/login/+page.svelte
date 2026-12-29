<script lang="ts">
	import { loginOrRegister } from '../auth.remote.ts';

	const { fields } = loginOrRegister;
</script>

<h1>Login</h1>
<form {...loginOrRegister}>
	<label>
		Email
		<input {...fields.email.as('email')} autocomplete="email" required />
	</label>
	<label>
		Password
		<input {...fields._password.as('password')} autocomplete="current-password" required />
	</label>
	<label>
		Name (for registration)
		<input {...fields.name.as('text')} autocomplete="name" />
	</label>
	<button {...fields.action.as('submit', 'login')} disabled={!!loginOrRegister.pending}>
		Login
	</button>
	<button {...fields.action.as('submit', 'register')} disabled={!!loginOrRegister.pending}>
		Register
	</button>
	{#each fields.allIssues() as issue (issue.message)}
		<p role="alert">{issue.message}</p>
	{/each}
</form>
