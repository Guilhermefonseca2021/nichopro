const loadDashboard = useCallback(async () => {
    if (!supabase) {
      setError("Configure o acesso ao Supabase para abrir o dashboard.");
      setLoading(false);
      return;
    }

    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      // Se a sessão expirou ou é inválida, redireciona para login automaticamente
      // instead of showing error and requiring manual retry
      router.replace("/");
      setAuthUser(null);
      return;
    }
    if (!session?.user) {
      router.replace("/");
      setAuthUser(null);
      return;
    }

    setAuthUser(toAuthUser(session.user));
    // access_until vem da migração do webhook da Kiwify; se ela ainda não
    // foi aplicada, lê o perfil sem a coluna em vez de travar o login.
    let { data: currentProfile, error: profileError } = await supabase
      .from("profiles")
      .select(
        "id, full_name, role, access_status, payment_status, access_until, created_at",
      )
      .eq("id", session.user.id)
      .maybeSingle();
    if (profileError) {
      ({ data: currentProfile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role, access_status, payment_status, created_at")
        .eq("id", session.user.id)
        .maybeSingle());
    }

    if (profileError || !currentProfile) {
      setError(
        profileError
          ? "Não foi possível ler o perfil no Supabase. Execute a migração do dashboard no SQL Editor e tente novamente."
          : "Seu login está confirmado, mas ainda não existe um perfil no banco. Execute a migração do dashboard no SQL Editor e tente novamente.",
      );
      setLoading(false);
      return;
    }

    setProfile(currentProfile as Profile);
    const accessExpired =
      "access_until" in currentProfile &&
      currentProfile.access_until !== null &&
      new Date(currentProfile.access_until).getTime() <= Date.now();
    setAccessExpired(accessExpired);

    const hasValidAccess =
      currentProfile.access_status === "approved" &&
      currentProfile.payment_status === "paid" &&
      !accessExpired;

    if (!hasValidAccess) {
      let accessError = "";
      if (
        currentProfile.payment_status === "expired" ||
        accessExpired
      ) {
        accessError = "Seu acesso expirou. Entre em contato suporte.";
      } else if (currentProfile.access_status === "rejected") {
        accessError =
          "Seu acesso não foi aprovado. Entre em contato com o suporte.";
      } else if (currentProfile.payment_status === "pending") {
        accessError =
          "Sua conta está aguardando a confirmação do pagamento.";
      } else if (currentProfile.access_status === "pending") {
        accessError =
          "Sua conta está em processamento. Assim que for aprovada, você poderá acessar seus nichos e prompts favoritos.";
      } else {
        accessError = "Sua conta não tem acesso aprovado. Entre em contato suporte.";
      }
      setNiches([]);
      setSubniches([]);
      setPrompts([]);
      setFavorites([]);
      setFavoritesError(accessError);
      setLoading(false);
      return;
    }

    const fetchAllPrompts = async () => {
      const rows: Prompt[] = [];
      const pageSize = 1000;
      for (let offset = 0; ; offset += pageSize) {
        const { data, error: promptQueryError } = await supabase
          .from("prompts")
          .select("*")
          .order("created_at", { ascending: false })
          .range(offset, offset + pageSize - 1);
        if (promptQueryError) return { data: rows, error: promptQueryError };
        rows.push(...((data ?? []) as Prompt[]));
        if (!data || data.length < pageSize) return { data: rows, error: null };
      }
    };

    const [
      { data: nicheData, error: nicheError },
      { data: subnicheData, error: subnicheError },
      { data: promptData, error: promptError },
      { data: favoriteData, error: favoriteError },
    ] = await Promise.all([
      supabase.from("niches").select("*").order("sort_order"),
      supabase.from("subniches").select("*").order("sort_order"),
      fetchAllPrompts(),
      supabase
        .from("prompt_favorites")
        .select("prompt_id")
        .eq("user_id", session.user.id),
    ]);

    const dataError = nicheError ?? subnicheError ?? promptError;
    if (dataError) {
      setError(
        "Não foi possível carregar a biblioteca. Confirme se a migração do dashboard foi aplicada no Supabase.",
      );
      setNiches([]);
      setSubniches([]);
      setPrompts([]);
      setFavorites([]);
      setFavoritesError("Não foi possível carregar a biblioteca. Confirme se a migração do dashboard foi aplicada no Supabase.");
      setLoading(false);
      return;
    }

    setNiches((nicheData ?? []) as Niche[]);
    setSubniches((subnicheData ?? []) as Subniche[]);
    setPrompts((promptData ?? []) as Prompt[]);
    if (favoriteError) {
      setFavorites([]);
      setFavoritesError(favoritesMigrationError);
    } else {
      setFavorites((favoriteData ?? []).map((item) => item.prompt_id));
      setFavoritesError("");
    }
    setLoading(false);
  }, [router, setAuthUser, supabase]);