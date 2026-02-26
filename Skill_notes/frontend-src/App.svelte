<script>
  import Router from "svelte-spa-router";
  import Main from "./Main.svelte";
  import Notifications from "svelte-notifications";

  const routes = new Map();
  routes.set(/^\/(.*)?/, Main);
</script>

<Notifications>
  <Router {routes} />
</Notifications>
