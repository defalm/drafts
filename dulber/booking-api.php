<?php
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply(array $data, int $status=200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function fail(string $message, int $status=400): void { reply(['ok'=>false,'message'=>$message],$status); }

$config = [];
$configPath = dirname(__DIR__) . '/dulber-telegram-config.php';
if (is_file($configPath)) { $loaded = require $configPath; if (is_array($loaded)) $config = $loaded; }
$token = (string)(getenv('TELEGRAM_BOT_TOKEN') ?: ($config['token'] ?? ''));
$chat = (string)(getenv('TELEGRAM_CHAT_ID') ?: ($config['chat_id'] ?? ''));
$ready = preg_match('/^[0-9]+:[A-Za-z0-9_-]{20,}$/D',$token) === 1 && preg_match('/^[1-9][0-9]{0,19}$/D',$chat) === 1 && function_exists('curl_init');
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'GET') reply(['ready'=>$ready]);
if ($method !== 'POST') fail('Метод не поддерживается.',405);
if (!empty($_SERVER['HTTP_ORIGIN'])) {
    $origin = parse_url($_SERVER['HTTP_ORIGIN']);
    $host = strtolower($origin['host'] ?? '') . (isset($origin['port']) ? ':' . $origin['port'] : '');
    if ($host !== strtolower($_SERVER['HTTP_HOST'] ?? '') || !in_array($origin['scheme'] ?? '', ['https','http'],true)) fail('Отправьте заявку с сайта салона.',403);
}
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') fail('Отправьте заявку с сайта салона.',403);
if (!$ready) fail('Бот пока не подключён. Позвоните в салон.',503);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail('Некорректный формат заявки.',415);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0)>8192) fail('Слишком большая заявка.',413);
$raw = file_get_contents('php://input',false,null,0,8193);
if ($raw===false || strlen($raw)>8192) fail('Слишком большая заявка.',413);
$d = json_decode($raw,true);
if (!is_array($d) || ($d['consent'] ?? false)!==true || ($d['website'] ?? null)!=='' || !is_int($d['category'] ?? null) || !is_int($d['service'] ?? null)) fail('Проверьте данные заявки.');
$catalog = json_decode((string)file_get_contents(__DIR__.'/booking-catalog.json'),true);
$r = $catalog[$d['category']][$d['service']] ?? null;
$name = is_string($d['name'] ?? null) ? trim($d['name']) : '';
$phone = is_string($d['phone'] ?? null) ? trim($d['phone']) : '';
$date = is_string($d['date'] ?? null) ? $d['date'] : '';
$time = is_string($d['time'] ?? null) ? $d['time'] : '';
$len = function_exists('mb_strlen') ? mb_strlen($name,'UTF-8') : strlen($name);
$digits = preg_replace('/[^0-9]/','',$phone);
$tz = new DateTimeZone('Europe/Moscow');$today = (new DateTimeImmutable('now',$tz))->format('Y-m-d');
$parsed = preg_match('/^\d{4}-\d{2}-\d{2}$/D',$date)===1 ? DateTimeImmutable::createFromFormat('!Y-m-d',$date,$tz) : false;
if (!$r || $len<2 || $len>80 || preg_match('/[\x00-\x1f\x7f]/',$name) || !preg_match('/^[+0-9 ()–.-]{7,30}$/uD',$phone) || strlen($digits)<7 || strlen($digits)>15 || !$parsed || $parsed->format('Y-m-d')!==$date || $date<$today || !preg_match('/^(09|1[0-7]):(00|30)$/D',$time)) fail('Проверьте имя, телефон, услугу, дату и время.');

// Store only hashed source identifiers and timestamps, outside the public directory.
$ratePath = sys_get_temp_dir().'/dulber-booking-'.hash('sha256',$token).'.json';
$fp = @fopen($ratePath,'c+');
if (!$fp) fail('Не удалось обработать заявку. Позвоните в салон.',503);
@chmod($ratePath,0600);
if (!flock($fp,LOCK_EX)) {fclose($fp);fail('Не удалось обработать заявку. Позвоните в салон.',503);}
$rawRate=stream_get_contents($fp,300000);
$rate=json_decode($rawRate ?: '{}',true);
if(!is_array($rate))$rate=[];
$now=time();
foreach($rate as $key=>$entry)if(!is_array($entry)||$now-($entry['start']??0)>=600)unset($rate[$key]);
$key=hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',$token);
$entry=$rate[$key]??['start'=>$now,'last'=>0,'count'=>0];
if($entry['count']>=6||$now-$entry['last']<12||(!isset($rate[$key])&&count($rate)>=2048)){flock($fp,LOCK_UN);fclose($fp);fail('Слишком много заявок. Попробуйте немного позже или позвоните в салон.',429);}
$entry['last']=$now;$entry['count']++;$rate[$key]=$entry;
rewind($fp);ftruncate($fp,0);fwrite($fp,json_encode($rate));fflush($fp);flock($fp,LOCK_UN);fclose($fp);
$id = strtoupper(bin2hex(random_bytes(4)));
$message=implode("\n",['✂️ НОВАЯ ЗАЯВКА · ДЮЛЬБЕР','№ '.$id,'','Услуга: '.$r['title'],'Стоимость по прайсу: '.$r['price'].($r['duration']?' · '.$r['duration']:''),'Желаемая дата: '.$parsed->format('d.m.Y'),'Желаемое время: '.$time.' (МСК)','','Клиент: '.$name,'Телефон: '.$phone,'','Статус: ожидает подтверждения мастером.']);
$ch=curl_init('https://api.telegram.org/bot'.$token.'/sendMessage');
curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_HTTPHEADER=>['Content-Type: application/json'],CURLOPT_POSTFIELDS=>json_encode(['chat_id'=>$chat,'text'=>$message,'protect_content'=>true],JSON_UNESCAPED_UNICODE),CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>5,CURLOPT_TIMEOUT=>12]);
$result=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
$sent=$result!==false?json_decode($result,true):null;
if($status<200||$status>=300||($sent['ok']??false)!==true)fail('Не удалось подтвердить доставку. Позвоните в салон, чтобы уточнить получение.',502);
reply(['ok'=>true,'requestId'=>$id]);
