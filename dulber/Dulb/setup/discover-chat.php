<?php
declare(strict_types=1);
// Запускать только через командную строку в приватной папке рядом с config.
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
$config=require __DIR__.'/dulber-telegram-config.php';
$token=(string)($config['token']??'');
if(!preg_match('/^[0-9]+:[A-Za-z0-9_-]{20,}$/D',$token)){fwrite(STDERR,"Сначала внесите токен в приватный config.\n");exit(1);}
$ch=curl_init('https://api.telegram.org/bot'.$token.'/getUpdates');
curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>5,CURLOPT_TIMEOUT=>15]);
$result=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
$data=$result!==false?json_decode($result,true):null;
if($status!==200||($data['ok']??false)!==true){fwrite(STDERR,"Не удалось получить сообщения. Проверьте токен и отсутствие webhook.\n");exit(1);}
$chats=[];
foreach($data['result']??[] as $update){
    $message=$update['message']??null;
    if(!is_array($message)||($message['chat']['type']??'')!=='private')continue;
    $id=(string)$message['chat']['id'];
    $name=trim(($message['chat']['first_name']??'').' '.($message['chat']['last_name']??''));
    $username=$message['chat']['username']??'';
    $chats[$id]=$name.($username?' (@'.$username.')':'');
}
if(!$chats){echo "Нет личных сообщений. Откройте бота в Telegram владельца, нажмите Start и отправьте новое сообщение.\n";exit;}
foreach($chats as $id=>$name)echo "Chat ID: ".$id." | ".$name."\n";
echo "Вставьте ID именно владельца салона в приватный config.\n";
