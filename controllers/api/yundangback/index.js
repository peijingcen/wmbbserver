'use strict';

var nodemailer = require('nodemailer');
var userModel = require('../../../models/wmbbusers.js');
var YDModel = require('../../../models/yundangtolocal.js');


function processString(str) {
	let firstCount = 0;
	let secondCount = 0;
	// 从左找到第二个字符 A 并去掉 A 左侧部分
	for (let i = 0; i < str.length; i++) {
		if (str[i] === '{') {
			firstCount++;
			if (firstCount === 2) {
				str = str.slice(i);
				break;
			}
		}
	}
	// 从右找到第二个字符 B 并去掉 B 右侧部分
	for (let i = str.length - 1; i >= 0; i--) {
		if (str[i] === '}') {
			secondCount++;
			if (secondCount === 2) {
				str = str.slice(0, i+1);
				break;
			}
		}
	}
	str = str.replace(/\\/g, '');
	//str = str.replace(/&/g, '-');
	return str;
}


module.exports = function (router) {
	//云当返回推送
	router.post('/YDBack/', function(req, res) {
		var yundangstr, raw, referenceno, statestr, statestrlist, localkeyid, subscriptionitem;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				console.log(req.body);
				//console.log(JSON.stringify(req.body));
				yundangstr = processString( JSON.stringify(req.body));
				//console.log('yundangstr='+yundangstr);
				
				//YDModel.newyundangrecord('', yundangstr);
				console.log('referenceno='+JSON.parse(yundangstr).referenceno);
				referenceno = JSON.parse(yundangstr).referenceno;
				localkeyid = JSON.parse(yundangstr).localkeyid;
				console.log('localkeyid='+localkeyid);
				console.log('referenceno='+referenceno);
				//console.log('yundangstr='+yundangstr);
				YDModel.newyundangrecord(localkeyid,referenceno,yundangstr);
				statestr = JSON.parse(yundangstr);
				
				console.log('length='+statestr.lstlinertrackingctnrinfo.length);
				if (statestr.lstlinertrackingctnrinfo.length>0) {
					statestrlist=JSON.stringify(statestr.lstlinertrackingctnrinfo[0].lstLinertrackingStatus);
				} else {
					statestrlist='';
				}
				
				YDModel.existsubdetailbyNo(referenceno, function(err, detailresult) {
					if (detailresult.length>0) {

						detailresult.forEach(function(item){
							if (item.state!=statestr.currentnode&&statestr.currentnode!=null) {
								YDModel.updatesunbsend(1,item.subscriptionitem, statestr.currentnode,statestr.blno,
								statestr.ctnrno, statestr.pol,statestr.polcd,statestr.dtp,statestr.dtpcd,
								statestrlist,
								'2000-01-01 00:00:00','',function(err, subresult) {
									if (!err) {
										YDModel.newyundangrecord(localkeyid,referenceno,'修改');
										res.end('{"status":0,"message":""}');
									} else {
										YDModel.newyundangrecord(localkeyid,referenceno,'失败');
										res.end('{"status":1,"message":"导入失败"}');
									}
								});	
							} else {
								YDModel.newyundangrecord(localkeyid,referenceno,'状态未改');
								res.end('{"status":0,"message":"单据状态未改"}');
							}							
						});
						
						
						// console.log('detailresult='+JSON.stringify(detailresult[0]));
						// subscriptionitem=detailresult[0].subscriptionitem;
						// console.log('state='+detailresult[0].state);
						// console.log('currentnode='+statestr.currentnode);
						// if (detailresult[0].state!=statestr.currentnode&&statestr.currentnode!=null) {
						// 	YDModel.updatesunbsend(1,subscriptionitem, statestr.currentnode,statestr.blno,
						// 	statestr.ctnrno, statestr.pol,statestr.polcd,statestr.dtp,statestr.dtpcd,
						// 	statestrlist,
						// 	'2000-01-01 00:00:00','',function(err, subresult) {
						// 		if (!err) {
						// 			YDModel.newyundangrecord(localkeyid,referenceno,'修改');
						// 			res.end('{"status":0,"message":""}');
						// 		} else {
						// 			YDModel.newyundangrecord(localkeyid,referenceno,'失败');
						// 			res.end('{"status":1,"message":"导入失败"}');
						// 		}
						// 	});	
						// } else {
						// 	YDModel.newyundangrecord(localkeyid,referenceno,'状态未改');
						// 	res.end('{"status":0,"message":"单据状态未改"}');
						// }

					} else {
						res.end('{"status":0,"message":"未找到指定单据"}');
					}
				});
			}
			else {
				res.end('{"status":3,"message":"登录失效。"}');
			}
		});
	});
}