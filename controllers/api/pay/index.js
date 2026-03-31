'use strict';

var request = require('request');
var md5=require('md5-node');

/**
 1.安装模块
 npm install md5-node --save
 2.引入模块
 var md5=require('md5-node');
 3.使用
 md5('123456');
 */


//wxApp 微信固定参数
var wxApp = {
  AppID: 'wx073bc48322db1362',
  AppSecret: 'fa5f7d82c32a2b3e147968077da27434',
  mch_id:'1499720482',
  device_info:'WEB',     //终端设备号(门店号或收银设备ID)，注意：PC网页或公众号内支付请传"WEB"
  key:'otCoBt7ub6bpr0Wff9icvhMJ3oUP0320',
  body:'test',
};
var state = 'Fh24fS2a3';
var myDate=new Date();


var getWxToken = function (code, callback) {
  var options = {
    method: 'get',
    url: 'https://api.weixin.qq.com/sns/oauth2/access_token?appid=' + wxApp.AppID + '&secret=' + wxApp.AppSecret +
    '&code=' + code + '&grant_type=authorization_code'
  };
  request(options, function (err, resp, body) {
    callback(err,resp,body)
  })
};



var getorder = function (out_trade_no, openid, total_fee, ip, nonce_str, sign, callback) {

  console.log(1);
  var orderparameter = {
    appid:wxApp.AppID,
    mch_id:wxApp.mch_id,
    device_info:wxApp.device_info,
    nonce_str:nonce_str,
    sign:sign,
    sign_type:'MD5',
    body:'宁波物贸帮帮信息科技有限公司',
    out_trade_no: out_trade_no,
    openid:openid,
    notify_url:'http://www.wumaobang.com',
    fee_type:'CNY',
    total_fee: total_fee,
    spbill_create_ip:ip,
    trade_type:'APP'
  };
  console.log(2);
  console.log(orderparameter);

  //scene_info:{"h5_info": {"type":"Wap","wap_url": "http://www.wumaobang.com","wap_name": "物贸帮帮"}}

  var options = {
    method: 'post',
    url: 'https://api.mch.weixin.qq.com/pay/unifiedorder',
    json: true,
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(orderparameter)
  };
  request(options, function (err, a, body) {
    callback(err, a, body)
  })
};

//body内容
/*{
      "appId":"wx2421b1c4370ec43b",     //公众号名称，由商户传入
      "timeStamp":"1395712654",         //时间戳，自1970年以来的秒数
      "nonceStr":"e61463f8efa94090b1f366cccfbbb444", //随机串
      "package":"prepay_id=u802345jgfjsdfgsdg888",
      "signType":"MD5",         //微信签名方式：
      "paySign":"70EA570631E4BB79628FBCA90534C63FF7FADD89" //微信签名
    }               //用户授权的作用域，使用逗号（,）分隔

function onBridgeReady(){
  WeixinJSBridge.invoke(
    'getBrandWCPayRequest', {
      "appId":wxApp.AppID,     //公众号名称，由商户传入
      "timeStamp":myDate.getTime(),         //时间戳，自1970年以来的秒数
      "nonceStr":Math.random().toString(36).substr(4), //随机串  4-36
      "package":"prepay_id=u802345jgfjsdfgsdg888",
      "signType":"MD5",         //微信签名方式：
      "paySign":"70EA570631E4BB79628FBCA90534C63FF7FADD89" //微信签名
    },
    function(res){
      if(res.err_msg == "get_brand_wcpay_request:ok" ){
        // 使用以上方式判断前端返回,微信团队郑重提示：
        //res.err_msg将在用户支付成功后返回ok，但并不保证它绝对可靠。
      }
    });
}


*/




module.exports = function (router) {

  router.post('/', function(req, res) {
    var out_trade_no = req.body.out_trade_no;
    var openid = req.body.openid;
    var total_fee = req.body.total_fee;
    var ip = req.body.ip;
    var nonce_str = Math.random().toString(36).substr(4);
    var sign = 'e61463f8efa94090b1f366cccfbbb444';//md5(wxApp.key).toUpperCase();
    console.log('out_trade_no='+out_trade_no);
    console.log('openid='+openid);
    console.log('total_fee='+total_fee);
    console.log('ip='+ip);

    getorder(out_trade_no, openid, total_fee, ip, nonce_str, sign, function (err, a, body) {
      console.log(JSON.parse(body));
      if(!err && body){
        var resObj = JSON.parse(body);
        //res.render('weixin/binding.html', {openid: resObj.openid});
        res.end('{"err":false,"resObj":"' + resObj + '"}');
      }
    })
  });
};
