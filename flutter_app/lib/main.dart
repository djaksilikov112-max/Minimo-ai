import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:uuid/uuid.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const supabaseUrl = 'https://isyqbtokjwbiphjhowxj.supabase.co';
const supabaseKey = 'sb_publishable_FMRbtT0Be_ZRgN2SAF8PVQ_ON7mFLCD';
const authRedirect = 'minimo://login-callback/';
const orange = Color(0xFFF28C28);
const secureStorage = FlutterSecureStorage();
final sb = Supabase.instance.client;

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(url: supabaseUrl, publishableKey: supabaseKey);
  runApp(const MinimoApp());
}

class MinimoApp extends StatelessWidget {
  const MinimoApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'MINIMO',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(seedColor: orange),
      scaffoldBackgroundColor: const Color(0xFFFBF3E8),
      appBarTheme: const AppBarTheme(backgroundColor: Color(0xFFFBF3E8), elevation: 0),
      cardTheme: CardThemeData(color: Colors.white.withValues(alpha: .9), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)), elevation: 0),
      inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: Colors.white, border: OutlineInputBorder(borderRadius: BorderRadius.circular(15), borderSide: BorderSide.none)),
    ),
    home: const AuthGate(),
  );
}

class AuthGate extends StatelessWidget {
  const AuthGate({super.key});
  @override
  Widget build(BuildContext context) => StreamBuilder<AuthState>(
    stream: sb.auth.onAuthStateChange,
    builder: (context, snapshot) => sb.auth.currentSession == null ? const LoginPage() : const MainPage(),
  );
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final email = TextEditingController(text: 'djaksilikov112@gmail.com'), password = TextEditingController(), code = TextEditingController();
  bool busy = false, sent = false, rememberPassword = true;
  String message = '';

  @override
  void initState() {
    super.initState();
    _loadSavedLogin();
  }

  Future<void> _loadSavedLogin() async {
    try {
      final savedEmail = await secureStorage.read(key: 'minimo_login_email');
      final savedPassword = await secureStorage.read(key: 'minimo_login_password');
      if (!mounted) return;
      if (savedEmail != null && savedEmail.isNotEmpty) email.text = savedEmail;
      if (savedPassword != null && savedPassword.isNotEmpty) password.text = savedPassword;
    } catch (_) {
      // Secure storage may be unavailable on some devices; manual login remains available.
    }
  }

  Future<void> _saveLoginDetails() async {
    try {
      await secureStorage.write(key: 'minimo_login_email', value: email.text.trim());
      if (rememberPassword && password.text.isNotEmpty) {
        await secureStorage.write(key: 'minimo_login_password', value: password.text);
      } else {
        await secureStorage.delete(key: 'minimo_login_password');
      }
    } catch (_) {
      if (mounted) setState(() => message = 'Kirish amalga oshdi, lekin parolni qurilmada saqlab bo‘lmadi.');
    }
  }
  Future<void> run(Future<void> Function() fn) async {
    setState(() { busy = true; message = ''; });
    try { await fn(); } on AuthException catch (e) { if (mounted) setState(() => message = e.message); }
    catch (e) { if (mounted) setState(() => message = e.toString()); }
    finally { if (mounted) setState(() => busy = false); }
  }
  Future<void> login() => run(() async {
    await sb.auth.signInWithPassword(email: email.text.trim(), password: password.text);
    await _saveLoginDetails();
  });
  Future<void> sendCode() => run(() async {
    if (email.text.trim().isEmpty) throw Exception('Emailni kiriting.');
    await sb.auth.signInWithOtp(email: email.text.trim(), shouldCreateUser: false, emailRedirectTo: authRedirect);
    if (mounted) setState(() { sent = true; message = 'Kod emailingizga yuborildi.'; });
  });
  Future<void> verify() => run(() async {
    await sb.auth.verifyOTP(email: email.text.trim(), token: code.text.trim(), type: OtpType.email);
  });
  @override
  void dispose() { email.dispose(); password.dispose(); code.dispose(); super.dispose(); }
  @override
  Widget build(BuildContext context) => Scaffold(body: SafeArea(child: Center(child: SingleChildScrollView(padding: const EdgeInsets.all(24), child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 430), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
    const SizedBox(height: 35),
    const CircleAvatar(radius: 45, backgroundColor: orange, child: Icon(Icons.cloud_rounded, size: 55, color: Colors.black87)),
    const SizedBox(height: 15),
    const Text('MINIMO', textAlign: TextAlign.center, style: TextStyle(fontSize: 34, fontWeight: FontWeight.w900, letterSpacing: 2)),
    const Text('Sizning shaxsiy AI yordamchingiz', textAlign: TextAlign.center),
    const SizedBox(height: 30),
    TextField(controller: email, keyboardType: TextInputType.emailAddress, decoration: const InputDecoration(labelText: 'Email')),
    const SizedBox(height: 10),
    TextField(controller: password, obscureText: true, decoration: const InputDecoration(labelText: 'Parol')),
    CheckboxListTile(
      contentPadding: EdgeInsets.zero,
      value: rememberPassword,
      activeColor: orange,
      onChanged: busy ? null : (v) => setState(() => rememberPassword = v ?? false),
      title: const Text('Parolni ushbu telefonda xavfsiz saqlash'),
      subtitle: const Text('Faqat muvaffaqiyatli kirgandan keyin saqlanadi.'),
      controlAffinity: ListTileControlAffinity.leading,
    ),
    const SizedBox(height: 6),
    FilledButton(onPressed: busy ? null : login, style: FilledButton.styleFrom(backgroundColor: orange, foregroundColor: Colors.black, padding: const EdgeInsets.all(15)), child: Text(busy ? 'Kutilmoqda…' : 'Kirish')),
    OutlinedButton(onPressed: busy ? null : sendCode, child: const Text('Mavjud emailga kod yuborish')),
    if (sent) ...[
      TextField(controller: code, keyboardType: TextInputType.number, maxLength: 6, decoration: const InputDecoration(labelText: '6 xonali kod')),
      FilledButton(onPressed: busy ? null : verify, child: const Text('Kodni tasdiqlash')),
    ],
    if (message.isNotEmpty) Padding(padding: const EdgeInsets.all(12), child: Text(message, textAlign: TextAlign.center, style: const TextStyle(color: Colors.red))),
    const Text('Mavjud MINIMO akkauntingizga bogʻlangan emaildan foydalaning. Yangi hisob ochmang.', textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: Colors.black54)),
  ]))))));
}

class MainPage extends StatefulWidget {
  const MainPage({super.key});
  @override
  State<MainPage> createState() => _MainPageState();
}

class _MainPageState extends State<MainPage> {
  int tab = 0;
  bool busy = true, tgConnected = false;
  String name = 'MINIMO', persona = 'calm';
  String? tgCode;
  List<Map<String,dynamic>> tasks = [], plans = [], memories = [];
  @override
  void initState() { super.initState(); refresh(); }
  void msg(String s) { if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(s))); }

  Future<void> refresh() async {
    setState(() => busy = true);
    try {
      final id = sb.auth.currentUser!.id;
      final taskRows = await sb.from('tasks').select().order('created_at');
      final planRows = await sb.from('plan_items').select().order('plan_date');
      final memoryRows = await sb.from('memories').select().order('created_at', ascending: false);
      final profile = await sb.from('profiles').select().eq('id', id).maybeSingle();
      tasks = List<Map<String,dynamic>>.from(taskRows);
      plans = List<Map<String,dynamic>>.from(planRows);
      memories = List<Map<String,dynamic>>.from(memoryRows);
      name = (profile?['name'] ?? sb.auth.currentUser?.userMetadata?['name'] ?? 'MINIMO').toString();
      persona = (sb.auth.currentUser?.userMetadata?['persona'] ?? 'calm').toString();
      try {
        final t = await sb.functions.invoke('telegram-sync');
        if (t.data is Map) {
          tgConnected = t.data['connected'] == true;
          final extra = (t.data['tasks'] as List? ?? []);
          final known = tasks.map((x) => x['id'].toString()).toSet();
          for (final raw in extra) {
            final x = Map<String,dynamic>.from(raw);
            if (!known.contains(x['id'].toString())) tasks.add({
              'id': x['id'], 'title': x['title'] ?? 'Telegram vazifasi',
              'priority': x['priority'] ?? 'oddiy', 'done': x['status'] == 'completed',
              'due_date': x['due_at'], '_telegram': true,
            });
          }
        }
      } catch (_) {}
    } catch (e) { msg('Yuklash xatosi: ' + e.toString()); }
    if (mounted) setState(() => busy = false);
  }

  Future<void> addTask(String title, String priority, String due) async {
    if (title.trim().isEmpty) return;
    try {
      if (tgConnected) {
        await sb.functions.invoke('telegram-sync', body: {'action':'task_create','title':title.trim(),'priority':priority,'due_date':due.isEmpty ? null : due});
      } else {
        await sb.from('tasks').insert({'title':title.trim(),'priority':priority,'due_date':due.isEmpty ? null : due,'done':false});
      }
      await refresh(); msg('Vazifa saqlandi.');
    } catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> toggleTask(Map<String,dynamic> x) async {
    try {
      if (x['_telegram'] == true) {
        await sb.functions.invoke('telegram-sync', body: {'action':'task_complete','id':x['id']});
      } else {
        await sb.from('tasks').update({'done':!(x['done'] == true)}).eq('id',x['id']);
      }
      await refresh();
    } catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> deleteTask(Map<String,dynamic> x) async {
    try {
      if (x['_telegram'] == true) {
        await sb.functions.invoke('telegram-sync', body: {'action':'task_delete','id':x['id']});
      } else { await sb.from('tasks').delete().eq('id',x['id']); }
      await refresh();
    } catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> addPlan(String time, String title) async {
    if (title.trim().isEmpty) return;
    try {
      await sb.from('plan_items').insert({'plan_date':DateTime.now().toIso8601String().substring(0,10),'start_time':time,'title':title.trim(),'done':false});
      await refresh();
    } catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> togglePlan(Map<String,dynamic> x) async {
    try { await sb.from('plan_items').update({'done':!(x['done'] == true)}).eq('id',x['id']); await refresh(); }
    catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> deletePlan(Map<String,dynamic> x) async {
    try { await sb.from('plan_items').delete().eq('id',x['id']); await refresh(); }
    catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> addMemory(String cat, String content) async {
    if (content.trim().isEmpty) return;
    try { await sb.from('memories').insert({'category':cat,'content':content.trim()}); await refresh(); }
    catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> deleteMemory(Map<String,dynamic> x) async {
    try { await sb.from('memories').delete().eq('id',x['id']); await refresh(); }
    catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> telegram(bool create) async {
    try {
      final r = create
        ? await sb.functions.invoke('telegram-link', body: {'action':'create'})
        : await sb.functions.invoke('telegram-link', method: HttpMethod.get);
      if (r.data is Map) {
        tgConnected = r.data['connected'] == true;
        tgCode = r.data['code']?.toString();
      }
      if (create && tgCode != null) msg('Botga /link ' + tgCode! + ' yuboring.');
      await refresh();
      if (mounted) setState(() {});
    } catch (e) { msg('Telegram xatosi: ' + e.toString()); }
  }
  Future<void> saveName(String v) async {
    try { await sb.from('profiles').update({'name':v}).eq('id',sb.auth.currentUser!.id); setState(() => name = v); msg('Ism saqlandi.'); }
    catch (e) { msg('Xatolik: ' + e.toString()); }
  }
  Future<void> setPersona(String v) async {
    try { await sb.auth.updateUser(UserAttributes(data: {'persona':v})); setState(() => persona = v); }
    catch (e) { msg('Xatolik: ' + e.toString()); }
  }

  @override
  Widget build(BuildContext context) {
    final today = DateTime.now().toIso8601String().substring(0,10);
    final pages = [
      _Home(name:name,tasks:tasks,plans:plans,memories:memories.length,chat:openChat,refresh:refresh),
      _Tasks(items:tasks,add:addTask,toggle:toggleTask,remove:deleteTask),
      _Plans(items:plans.where((x)=>x['plan_date']==today).toList(),add:addPlan,toggle:togglePlan,remove:deletePlan),
      _Memories(items:memories,add:addMemory,remove:deleteMemory),
      _Settings(name:name,email:sb.auth.currentUser?.email ?? '',connected:tgConnected,code:tgCode,persona:persona,connect:()=>telegram(true),reload:()=>telegram(false),saveName:saveName,setPersona:setPersona),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('MINIMO',style:TextStyle(fontWeight:FontWeight.w900,letterSpacing:1.5)),actions:[
        IconButton(onPressed:refresh,icon:const Icon(Icons.refresh)),
        IconButton(onPressed:openChat,icon:const Icon(Icons.auto_awesome,color:orange)),
      ]),
      body: busy && tasks.isEmpty && plans.isEmpty && memories.isEmpty ? const Center(child:CircularProgressIndicator(color:orange)) : IndexedStack(index:tab,children:pages),
      floatingActionButton: tab==0 ? FloatingActionButton.extended(backgroundColor:orange,foregroundColor:Colors.black,onPressed:openChat,icon:const Icon(Icons.auto_awesome),label:const Text('MINIMO AI')) : null,
      bottomNavigationBar: NavigationBar(selectedIndex:tab,onDestinationSelected:(i)=>setState(()=>tab=i),indicatorColor:orange.withValues(alpha:.2),destinations:const [
        NavigationDestination(icon:Icon(Icons.home),label:'Bosh'),
        NavigationDestination(icon:Icon(Icons.task_alt),label:'Vazifa'),
        NavigationDestination(icon:Icon(Icons.calendar_month),label:'Reja'),
        NavigationDestination(icon:Icon(Icons.lightbulb_outline),label:'Xotira'),
        NavigationDestination(icon:Icon(Icons.settings),label:'Sozlama'),
      ]),
    );
  }
  void openChat() { Navigator.push(context,MaterialPageRoute(builder:(_)=>ChatPage(persona:persona))); }
}

class _Home extends StatelessWidget {
  const _Home({required this.name,required this.tasks,required this.plans,required this.memories,required this.chat,required this.refresh});
  final String name; final List<Map<String,dynamic>> tasks,plans; final int memories;
  final VoidCallback chat; final Future<void> Function() refresh;
  @override
  Widget build(BuildContext context) {
    final open = tasks.where((x)=>x['done']!=true).length;
    return RefreshIndicator(onRefresh:refresh,child:ListView(padding:const EdgeInsets.all(16),children:[
      Text('Xush kelibsiz, ' + name + '!',style:const TextStyle(fontSize:25,fontWeight:FontWeight.w800)),
      const Text('Bugun nimadan boshlaymiz?'),
      const SizedBox(height:16),
      Container(padding:const EdgeInsets.all(20),decoration:BoxDecoration(borderRadius:BorderRadius.circular(24),gradient:const LinearGradient(colors:[Color(0xFFFFC27A),orange,Color(0xFFE8743A)])),child:const Row(children:[
        Expanded(child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[Text('MINIMO AI',style:TextStyle(fontSize:21,fontWeight:FontWeight.w900)),SizedBox(height:5),Text('Maqsadlaringiz sari birga harakat qilamiz.')])),
        Icon(Icons.cloud_rounded,size:64),
      ])),
      Row(children:[
        Expanded(child:_stat('Ochiq vazifalar',open,Icons.task_alt)),
        Expanded(child:_stat('Bugungi rejalar',plans.where((x)=>x['plan_date']==DateTime.now().toIso8601String().substring(0,10)).length,Icons.event_note)),
      ]),
      Row(children:[Expanded(child:_stat('Xotira',memories,Icons.lightbulb)),Expanded(child:_stat('Jami vazifalar',tasks.length,Icons.checklist))]),
      Card(child:ListTile(leading:const Icon(Icons.auto_awesome,color:orange),title:const Text('MINIMO bilan suhbat'),subtitle:const Text('AI yordamchingizga savol bering'),trailing:const Icon(Icons.chevron_right),onTap:chat)),
      const Padding(padding:EdgeInsets.only(top:12,bottom:6),child:Text('Ustuvor vazifalar',style:TextStyle(fontSize:18,fontWeight:FontWeight.bold))),
      ...tasks.where((x)=>x['done']!=true).take(5).map((x)=>Card(child:ListTile(leading:const Icon(Icons.circle_outlined,color:orange),title:Text(x['title']?.toString()??''),subtitle:Text(x['priority']?.toString()??'oddiy')))),
    ]));
  }
  Widget _stat(String label,int value,IconData icon)=>Card(child:Padding(padding:const EdgeInsets.all(14),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[Icon(icon,color:orange),Text(value.toString(),style:const TextStyle(fontSize:25,fontWeight:FontWeight.w900)),Text(label,style:const TextStyle(fontSize:12,color:Colors.black54))])));
}

class _Tasks extends StatelessWidget {
  const _Tasks({required this.items,required this.add,required this.toggle,required this.remove});
  final List<Map<String,dynamic>> items;
  final Future<void> Function(String,String,String) add;
  final Future<void> Function(Map<String,dynamic>) toggle,remove;
  @override
  Widget build(BuildContext context)=>ListView(padding:const EdgeInsets.all(16),children:[
    const Text('Vazifalar',style:TextStyle(fontSize:25,fontWeight:FontWeight.w800)),
    FilledButton.icon(style:FilledButton.styleFrom(backgroundColor:orange,foregroundColor:Colors.black),onPressed:()=>_taskDialog(context,add),icon:const Icon(Icons.add),label:const Text('Yangi vazifa')),
    ...items.map((x)=>Card(child:ListTile(leading:Checkbox(value:x['done']==true,activeColor:orange,onChanged:(_)=>toggle(x)),title:Text(x['title']?.toString()??'',style:TextStyle(decoration:x['done']==true?TextDecoration.lineThrough:null)),subtitle:Text(x['priority']?.toString()??'oddiy'),trailing:IconButton(icon:const Icon(Icons.delete_outline),onPressed:()=>remove(x))))),
  ]);
}

Future<void> _taskDialog(BuildContext context,Future<void> Function(String,String,String) add) async {
  final title=TextEditingController(),due=TextEditingController(); String priority='oddiy';
  await showDialog(context:context,builder:(ctx)=>StatefulBuilder(builder:(ctx,set)=>AlertDialog(title:const Text('Yangi vazifa'),content:Column(mainAxisSize:MainAxisSize.min,children:[
    TextField(controller:title,decoration:const InputDecoration(labelText:'Vazifa')),
    DropdownButtonFormField<String>(value:priority,items:const[DropdownMenuItem(value:'yuqori',child:Text('Yuqori')),DropdownMenuItem(value:'oddiy',child:Text('Oddiy')),DropdownMenuItem(value:'past',child:Text('Past'))],onChanged:(v)=>set(()=>priority=v??'oddiy')),
    TextField(controller:due,decoration:const InputDecoration(labelText:'Muddat YYYY-MM-DD (ixtiyoriy)')),
  ]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Bekor')),FilledButton(onPressed:(){Navigator.pop(ctx);add(title.text,priority,due.text.trim());},child:const Text('Saqlash'))])));
  title.dispose();due.dispose();
}

class _Plans extends StatelessWidget {
  const _Plans({required this.items,required this.add,required this.toggle,required this.remove});
  final List<Map<String,dynamic>> items;
  final Future<void> Function(String,String) add;
  final Future<void> Function(Map<String,dynamic>) toggle,remove;
  @override
  Widget build(BuildContext context)=>ListView(padding:const EdgeInsets.all(16),children:[
    const Text('Kunlik reja',style:TextStyle(fontSize:25,fontWeight:FontWeight.w800)),
    FilledButton.icon(style:FilledButton.styleFrom(backgroundColor:orange,foregroundColor:Colors.black),onPressed:()=>_planDialog(context,add),icon:const Icon(Icons.add),label:const Text('Rejaga qoʻshish')),
    ...items.map((x)=>Card(child:ListTile(leading:Checkbox(value:x['done']==true,activeColor:orange,onChanged:(_)=>toggle(x)),title:Text(x['title']?.toString()??''),subtitle:Text(x['start_time']?.toString()??''),trailing:IconButton(icon:const Icon(Icons.delete_outline),onPressed:()=>remove(x))))),
    if(items.isEmpty)const Padding(padding:EdgeInsets.all(24),child:Text('Bugun uchun reja yoʻq.',textAlign:TextAlign.center)),
  ]);
}

Future<void> _planDialog(BuildContext context,Future<void> Function(String,String) add) async {
  final title=TextEditingController(); TimeOfDay time=TimeOfDay.now();
  await showDialog(context:context,builder:(ctx)=>StatefulBuilder(builder:(ctx,set)=>AlertDialog(title:const Text('Rejaga qoʻshish'),content:Column(mainAxisSize:MainAxisSize.min,children:[
    TextField(controller:title,decoration:const InputDecoration(labelText:'Reja')),
    OutlinedButton(onPressed:()async{final t=await showTimePicker(context:ctx,initialTime:time);if(t!=null)set(()=>time=t);},child:Text(time.format(ctx))),
  ]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Bekor')),FilledButton(onPressed:(){Navigator.pop(ctx);final h=time.hour.toString().padLeft(2,'0');final m=time.minute.toString().padLeft(2,'0');add(h+':'+m+':00',title.text);},child:const Text('Saqlash'))])));
  title.dispose();
}

class _Memories extends StatelessWidget {
  const _Memories({required this.items,required this.add,required this.remove});
  final List<Map<String,dynamic>> items;
  final Future<void> Function(String,String) add;
  final Future<void> Function(Map<String,dynamic>) remove;
  @override
  Widget build(BuildContext context)=>ListView(padding:const EdgeInsets.all(16),children:[
    const Text('Xotira',style:TextStyle(fontSize:25,fontWeight:FontWeight.w800)),
    FilledButton.icon(style:FilledButton.styleFrom(backgroundColor:orange,foregroundColor:Colors.black),onPressed:()=>_memoryDialog(context,add),icon:const Icon(Icons.add),label:const Text('Xotiraga yozish')),
    ...items.map((x)=>Card(child:ListTile(leading:const Icon(Icons.lightbulb,color:orange),title:Text(x['content']?.toString()??''),subtitle:Text(x['category']?.toString()??''),trailing:IconButton(icon:const Icon(Icons.delete_outline),onPressed:()=>remove(x))))),
  ]);
}

Future<void> _memoryDialog(BuildContext context,Future<void> Function(String,String) add) async {
  final text=TextEditingController();String category='Maqsad';const cats=['Afzallik','Maqsad','Kun tartibi','Kontakt','Loyiha','Oʻqish','Qaror'];
  await showDialog(context:context,builder:(ctx)=>StatefulBuilder(builder:(ctx,set)=>AlertDialog(title:const Text('Xotiraga yozish'),content:Column(mainAxisSize:MainAxisSize.min,children:[
    DropdownButtonFormField<String>(value:category,items:cats.map((x)=>DropdownMenuItem(value:x,child:Text(x))).toList(),onChanged:(v)=>set(()=>category=v??'Maqsad')),
    TextField(controller:text,maxLines:3,decoration:const InputDecoration(labelText:'Maʼlumot')),
  ]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Bekor')),FilledButton(onPressed:(){Navigator.pop(ctx);add(category,text.text);},child:const Text('Saqlash'))])));
  text.dispose();
}

class _Settings extends StatelessWidget {
  const _Settings({required this.name,required this.email,required this.connected,required this.code,required this.persona,required this.connect,required this.reload,required this.saveName,required this.setPersona});
  final String name,email,persona;final bool connected;final String? code;final VoidCallback connect,reload;final Future<void> Function(String) saveName,setPersona;
  @override
  Widget build(BuildContext context){
    final c=TextEditingController(text:name);
    return ListView(padding:const EdgeInsets.all(16),children:[
      const Text('Sozlamalar',style:TextStyle(fontSize:25,fontWeight:FontWeight.w800)),
      Card(child:Padding(padding:const EdgeInsets.all(14),child:Column(children:[TextField(controller:c,decoration:const InputDecoration(labelText:'Ismingiz')),FilledButton(onPressed:()=>saveName(c.text),child:const Text('Ismni saqlash')),Text(email)]))),
      Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
        Row(children:[const Expanded(child:Text('Telegram',style:TextStyle(fontSize:18,fontWeight:FontWeight.bold))),Chip(label:Text(connected?'Ulangan':'Ulanmagan'))]),
        const Text('Mavjud MINIMO Telegram botini shu hisobga ulang.'),
        if(code!=null)SelectableText('Botga yuboring: /link '+code!,style:const TextStyle(fontWeight:FontWeight.bold,color:orange,fontSize:17)),
        Wrap(spacing:8,children:[
          FilledButton(onPressed:connected?reload:connect,child:Text(connected?'Holatni yangilash':'Telegramni ulash')),
          OutlinedButton(onPressed:()=>launchUrl(Uri.parse('https://t.me/MinimoAI_bot'),mode:LaunchMode.externalApplication),child:const Text('Botni ochish')),
        ]),
      ]))),
      Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
        const Text('AI shaxsiyati',style:TextStyle(fontSize:18,fontWeight:FontWeight.bold)),
        Wrap(spacing:6,children:[for(final p in {'strict':'Qatʼiy','happy':'Quvnoq','romantic':'Romantik','calm':'Xotirjam','smart':'Aqlli'}.entries)ChoiceChip(label:Text(p.value),selected:persona==p.key,onSelected:(_)=>setPersona(p.key))]),
      ]))),
      Card(child:const ListTile(leading:Icon(Icons.security),title:Text('Mavjud Supabase bazasi'),subtitle:Text('Yangi hisob yoki maʼlumotlar bazasi yaratilmaydi.'))),
      OutlinedButton.icon(onPressed:()=>sb.auth.signOut(),icon:const Icon(Icons.logout),label:const Text('Chiqish')),
    ]);
  }
}

class ChatPage extends StatefulWidget {
  const ChatPage({super.key,required this.persona});final String persona;
  @override
  State<ChatPage> createState()=>_ChatPageState();
}
class _ChatPageState extends State<ChatPage>{
  final input=TextEditingController();final messages=<Map<String,String>>[];bool loading=false;String? cid;
  @override
  void dispose(){input.dispose();super.dispose();}
  Future<void> send()async{
    final text=input.text.trim();if(text.isEmpty||loading)return;input.clear();
    setState(()=>messages.add({'role':'user','text':text}));setState(()=>loading=true);
    try{
      cid??=const Uuid().v4();
      if(messages.length==1)await sb.from('conversations').insert({'id':cid,'title':text.length>48?text.substring(0,48):text});
      final hist=messages.map((m)=>{'role':m['role'],'text':m['text']}).toList();
      final r=await sb.functions.invoke('chat',body:{'messages':hist,'persona':widget.persona,'voice':false});
      final answer=r.data is Map?(r.data['text']?.toString()??'Javob kelmadi.'):'Javob kelmadi.';
      messages.add({'role':'assistant','text':answer});
      await sb.from('messages').insert([{'conversation_id':cid,'role':'user','content':text},{'conversation_id':cid,'role':'assistant','content':answer}]);
    }catch(e){messages.add({'role':'assistant','text':'Xatolik: '+e.toString()});}
    if(mounted)setState(()=>loading=false);
  }
  @override
  Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:const Text('MINIMO AI')),body:Column(children:[
    Expanded(child:ListView(padding:const EdgeInsets.all(14),children:[
      for(final m in messages)Align(alignment:m['role']=='user'?Alignment.centerRight:Alignment.centerLeft,child:Container(constraints:const BoxConstraints(maxWidth:320),margin:const EdgeInsets.symmetric(vertical:5),padding:const EdgeInsets.all(14),decoration:BoxDecoration(color:m['role']=='user'?const Color(0xFFFFDDBB):Colors.white,borderRadius:BorderRadius.circular(18)),child:Text(m['text']??''))),
      if(loading)const Padding(padding:EdgeInsets.all(12),child:CircularProgressIndicator(color:orange)),
    ])),
    SafeArea(child:Padding(padding:const EdgeInsets.all(10),child:Row(children:[
      Expanded(child:TextField(controller:input,minLines:1,maxLines:4,decoration:const InputDecoration(hintText:'MINIMOdan soʻrang…'))),
      IconButton.filled(onPressed:loading?null:send,style:IconButton.styleFrom(backgroundColor:orange,foregroundColor:Colors.black),icon:const Icon(Icons.send)),
    ]))),
  ]));
}
